"""Publicação da camada Gold validada para Apache Iceberg e PostgreSQL (Metabase)."""

from __future__ import annotations

from typing import Any

import duckdb

from ingestion.config import LakehouseConfig, load_config
from ingestion.iceberg_catalog import publish_arrow_to_iceberg

GOLD_TABLES = (
    "dim_customers",
    "dim_products",
    "fct_orders",
    "fct_daily_revenue",
)


def sync_gold_tables(config: LakehouseConfig | None = None) -> dict[str, Any]:
    """Lê os marts Gold no DuckDB, grava snapshots no Iceberg e atualiza o schema gold no Postgres."""
    cfg = config or load_config()
    con = duckdb.connect(cfg.duckdb_path)
    results: dict[str, Any] = {}

    try:
        con.execute("LOAD postgres;")
        pg_conn_str = (
            f"dbname={cfg.postgres_analytics_db} "
            f"user={cfg.postgres_user} "
            f"password={cfg.postgres_password} "
            f"host={cfg.postgres_host} "
            f"port={cfg.postgres_port}"
        )
        con.execute(f"ATTACH '{pg_conn_str}' AS pg_serving (TYPE POSTGRES);")
        con.execute("CREATE SCHEMA IF NOT EXISTS pg_serving.gold;")

        for table_name in GOLD_TABLES:
            arrow_table = con.sql(f"SELECT * FROM gold.{table_name}").fetch_arrow_table()
            iceberg_meta = publish_arrow_to_iceberg(
                config=cfg,
                namespace="gold",
                table_name=table_name,
                arrow_table=arrow_table,
            )

            con.execute(f"DROP TABLE IF EXISTS pg_serving.gold.{table_name};")
            con.execute(
                f"CREATE TABLE pg_serving.gold.{table_name} AS "
                f"SELECT * FROM gold.{table_name};"
            )

            results[table_name] = {
                "rows_synced": arrow_table.num_rows,
                "iceberg_snapshot_id": iceberg_meta["snapshot_id"],
                "postgres_table": f"analytics.gold.{table_name}",
            }
    finally:
        con.close()

    return results
