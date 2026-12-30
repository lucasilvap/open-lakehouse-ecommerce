"""Asset Checks de observabilidade e qualidade de dados no Dagster."""

from datetime import datetime, timezone

import duckdb
from dagster import AssetCheckResult, AssetCheckSeverity, AssetKey, MetadataValue, asset_check

from ingestion.config import load_config
from ingestion.iceberg_catalog import get_iceberg_catalog


@asset_check(
    asset=AssetKey(["bronze", "orders"]),
    name="bronze_orders_volume_monotonicity",
    description="Garante que o snapshot atual de bronze.orders no Apache Iceberg não está vazio e não sofreu queda abrupta de volume.",
)
def check_bronze_orders_volume() -> AssetCheckResult:
    cfg = load_config()
    catalog = get_iceberg_catalog(cfg)
    table = catalog.load_table("bronze.orders")
    data_snapshots = [
        snap
        for snap in table.snapshots()
        if snap.summary and int(snap.summary.get("total-records", "0") or 0) > 0
    ]

    if not data_snapshots:
        return AssetCheckResult(
            passed=False,
            severity=AssetCheckSeverity.ERROR,
            description="Nenhum snapshot com registros encontrado em bronze.orders.",
        )

    curr_records = int(data_snapshots[-1].summary.get("total-records", "0"))
    prev_records = (
        int(data_snapshots[-2].summary.get("total-records", "0"))
        if len(data_snapshots) >= 2
        else 0
    )
    passed = curr_records > 0 and curr_records >= prev_records

    return AssetCheckResult(
        passed=passed,
        severity=AssetCheckSeverity.ERROR,
        metadata={
            "total_data_snapshots": MetadataValue.int(len(data_snapshots)),
            "previous_snapshot_records": MetadataValue.int(prev_records),
            "current_snapshot_records": MetadataValue.int(curr_records),
            "delta_records": MetadataValue.int(curr_records - prev_records),
        },
        description=(
            f"Volume validado: {prev_records} -> {curr_records} registros em bronze.orders."
            if passed
            else f"Anomalia de volume detectada: {prev_records} -> {curr_records} registros."
        ),
    )


@asset_check(
    asset=AssetKey(["serving", "gold_iceberg_and_metabase_sync"]),
    name="gold_orders_freshness_sla",
    description="Valida que o dado mais recente em gold.fct_orders respeita o SLA de freshness (máximo 24h em UTC).",
)
def check_gold_orders_freshness() -> AssetCheckResult:
    cfg = load_config()
    max_age_hours = 24.0
    con = duckdb.connect(cfg.duckdb_path, read_only=True)
    try:
        row = con.sql("SELECT MAX(updated_at_utc) FROM gold.fct_orders").fetchone()
    finally:
        con.close()

    if not row or row[0] is None:
        return AssetCheckResult(
            passed=False,
            severity=AssetCheckSeverity.ERROR,
            description="Tabela gold.fct_orders está vazia.",
        )

    latest_ts: datetime = row[0]
    if latest_ts.tzinfo is None:
        latest_ts = latest_ts.replace(tzinfo=timezone.utc)
    now_utc = datetime.now(timezone.utc)
    age_hours = round(max((now_utc - latest_ts).total_seconds() / 3600.0, 0.0), 3)
    passed = age_hours <= max_age_hours

    return AssetCheckResult(
        passed=passed,
        severity=AssetCheckSeverity.WARN if not passed else AssetCheckSeverity.ERROR,
        metadata={
            "latest_updated_at_utc": MetadataValue.text(latest_ts.isoformat()),
            "age_hours": MetadataValue.float(age_hours),
            "sla_max_hours": MetadataValue.float(max_age_hours),
        },
        description=(
            f"Freshness dentro do SLA ({age_hours}h <= {max_age_hours}h)."
            if passed
            else f"Freshness fora do SLA ({age_hours}h > {max_age_hours}h)."
        ),
    )


@asset_check(
    asset=AssetKey(["serving", "gold_iceberg_and_metabase_sync"]),
    name="gold_cross_engine_parity",
    description="Valida paridade exata de linhas e receita BRL entre DuckDB, Apache Iceberg e PostgreSQL Serving (Metabase).",
)
def check_gold_serving_parity() -> AssetCheckResult:
    cfg = load_config()
    catalog = get_iceberg_catalog(cfg)
    iceberg_rows = catalog.load_table("gold.fct_orders").scan().to_arrow().num_rows

    con = duckdb.connect(cfg.duckdb_path)
    try:
        con.execute("LOAD postgres;")
        pg_conn_str = (
            f"dbname={cfg.postgres_analytics_db} "
            f"user={cfg.postgres_user} "
            f"password={cfg.postgres_password} "
            f"host={cfg.postgres_host} "
            f"port={cfg.postgres_port}"
        )
        con.execute(f"ATTACH '{pg_conn_str}' AS pg_check (TYPE POSTGRES);")

        duck_orders, duck_rev = con.sql(
            "SELECT COUNT(*), ROUND(SUM(net_revenue_brl), 2) FROM gold.fct_orders"
        ).fetchone()
        pg_orders, pg_rev = con.sql(
            "SELECT COUNT(*), ROUND(SUM(net_revenue_brl), 2) FROM pg_check.gold.fct_orders"
        ).fetchone()
        pg_daily_orders, pg_daily_rev = con.sql(
            "SELECT SUM(total_orders), ROUND(SUM(net_revenue_brl), 2) FROM pg_check.gold.fct_daily_revenue"
        ).fetchone()
    finally:
        con.close()

    rows_match = (duck_orders == pg_orders == iceberg_rows == pg_daily_orders)
    rev_match = (abs(float(duck_rev) - float(pg_rev)) < 0.01) and (
        abs(float(pg_rev) - float(pg_daily_rev)) < 0.01
    )
    passed = rows_match and rev_match

    return AssetCheckResult(
        passed=passed,
        severity=AssetCheckSeverity.ERROR,
        metadata={
            "duckdb_orders": MetadataValue.int(int(duck_orders)),
            "iceberg_orders": MetadataValue.int(int(iceberg_rows)),
            "postgres_orders": MetadataValue.int(int(pg_orders)),
            "postgres_daily_orders": MetadataValue.int(int(pg_daily_orders)),
            "duckdb_net_revenue_brl": MetadataValue.float(float(duck_rev)),
            "postgres_net_revenue_brl": MetadataValue.float(float(pg_rev)),
            "postgres_daily_revenue_brl": MetadataValue.float(float(pg_daily_rev)),
        },
        description=(
            f"Paridade 100% confirmada: {pg_orders} pedidos e {pg_rev:,.2f} BRL em DuckDB, Iceberg e PostgreSQL."
            if passed
            else "Divergência detectada entre DuckDB, Apache Iceberg e PostgreSQL Serving."
        ),
    )
