"""Utilitário CLI para auditoria de snapshots e Time Travel em tabelas Apache Iceberg."""

from __future__ import annotations

import argparse
from datetime import datetime, timezone

import duckdb

from ingestion.config import load_config
from ingestion.iceberg_catalog import get_iceberg_catalog


def inspect_time_travel(table_identifier: str) -> None:
    cfg = load_config()
    catalog = get_iceberg_catalog(cfg)
    table = catalog.load_table(table_identifier)
    snapshots = list(table.snapshots())

    print(f"\n=== Apache Iceberg Time Travel: {table_identifier} ===")
    print(f"Total de snapshots: {len(snapshots)}")
    if not snapshots:
        print("Nenhum snapshot registrado ainda.")
        return

    for idx, snap in enumerate(snapshots, start=1):
        ts_utc = datetime.fromtimestamp(snap.timestamp_ms / 1000, tz=timezone.utc).strftime(
            "%Y-%m-%d %H:%M:%S UTC"
        )
        summary = snap.summary
        op = summary.operation.value if summary and summary.operation else "unknown"
        added = summary.get("added-records", "?") if summary else "?"
        total = summary.get("total-records", "?") if summary else "?"
        print(
            f"  [{idx}] snapshot_id={snap.snapshot_id} | {ts_utc} | op={op} "
            f"| added_records={added} | total_records={total}"
        )

    data_snapshots = [
        snap
        for snap in snapshots
        if snap.summary and int(snap.summary.get("total-records", "0") or 0) > 0
    ]
    if len(data_snapshots) < 2:
        print("Execute um segundo lote incremental para comparar dois snapshots históricos.")
        return

    prev_snap = data_snapshots[-2]
    curr_snap = data_snapshots[-1]

    prev_arrow = table.scan(snapshot_id=prev_snap.snapshot_id).to_arrow()
    curr_arrow = table.scan(snapshot_id=curr_snap.snapshot_id).to_arrow()

    con = duckdb.connect()
    con.register("snap_prev", prev_arrow)
    con.register("snap_curr", curr_arrow)

    print(
        f"\nComparação Time Travel: snapshot {prev_snap.snapshot_id} -> {curr_snap.snapshot_id}"
    )

    if table_identifier == "gold.fct_orders":
        metrics = con.sql(
            """
            WITH p AS (
                SELECT
                    COUNT(*) AS total_orders,
                    COUNT(*) FILTER (WHERE order_status = 'completed') AS completed_orders,
                    ROUND(SUM(net_revenue_brl) FILTER (WHERE order_status NOT IN ('cancelled', 'refunded')), 2) AS net_rev_brl
                FROM snap_prev
            ),
            c AS (
                SELECT
                    COUNT(*) AS total_orders,
                    COUNT(*) FILTER (WHERE order_status = 'completed') AS completed_orders,
                    ROUND(SUM(net_revenue_brl) FILTER (WHERE order_status NOT IN ('cancelled', 'refunded')), 2) AS net_rev_brl
                FROM snap_curr
            )
            SELECT
                p.total_orders AS prev_orders,
                c.total_orders AS curr_orders,
                c.total_orders - p.total_orders AS delta_orders,
                p.completed_orders AS prev_completed,
                c.completed_orders AS curr_completed,
                c.completed_orders - p.completed_orders AS delta_completed,
                p.net_rev_brl AS prev_rev_brl,
                c.net_rev_brl AS curr_rev_brl,
                ROUND(c.net_rev_brl - p.net_rev_brl, 2) AS delta_rev_brl
            FROM p, c
            """
        ).fetchone()
        print(
            f"  Pedidos totais:    {metrics[0]} -> {metrics[1]} (delta: +{metrics[2]})\n"
            f"  Pedidos completed: {metrics[3]} -> {metrics[4]} (delta: +{metrics[5]} incluindo CDC)\n"
            f"  Receita BRL:       {metrics[6]:,.2f} -> {metrics[7]:,.2f} (delta: +{metrics[8]:,.2f})"
        )
    elif table_identifier == "bronze.orders":
        metrics = con.sql(
            """
            SELECT
                (SELECT COUNT(*) FROM snap_prev) AS prev_rows,
                (SELECT COUNT(*) FROM snap_curr) AS curr_rows,
                (SELECT COUNT(DISTINCT order_id) FROM snap_prev) AS prev_distinct_orders,
                (SELECT COUNT(DISTINCT order_id) FROM snap_curr) AS curr_distinct_orders
            """
        ).fetchone()
        cdc_events = (metrics[1] - metrics[0]) - (metrics[3] - metrics[2])
        print(
            f"  Linhas append-only: {metrics[0]} -> {metrics[1]} (delta: +{metrics[1] - metrics[0]})\n"
            f"  Pedidos únicos:     {metrics[2]} -> {metrics[3]} (novos pedidos: +{metrics[3] - metrics[2]})\n"
            f"  Eventos CDC update: {cdc_events} atualizações de status preservadas no histórico"
        )
    else:
        print(
            f"  Linhas no snapshot anterior: {prev_arrow.num_rows}\n"
            f"  Linhas no snapshot atual:    {curr_arrow.num_rows} "
            f"(delta: {curr_arrow.num_rows - prev_arrow.num_rows:+d})"
        )

    con.close()


def main() -> None:
    parser = argparse.ArgumentParser(description="Auditoria de Time Travel no Apache Iceberg")
    parser.add_argument(
        "--tables",
        nargs="+",
        default=["bronze.orders", "gold.fct_orders"],
        help="Lista de tabelas Iceberg no formato namespace.tabela",
    )
    args = parser.parse_args()
    for table_id in args.tables:
        inspect_time_travel(table_id)


if __name__ == "__main__":
    main()
