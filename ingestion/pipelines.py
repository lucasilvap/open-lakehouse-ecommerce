"""Pipelines de ingestão dlt -> MinIO (Parquet Bronze) -> Apache Iceberg (backfill e incremental)."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import dlt

from ingestion.config import LakehouseConfig, load_config
from ingestion.iceberg_catalog import publish_arrow_to_iceberg, read_bronze_parquet_as_arrow
from ingestion.sources.ecommerce import (
    ecommerce_source,
    prepare_ecommerce_batch,
    save_cursor_state,
)
from ingestion.sources.fx_rates import fx_rates_source

ECOMMERCE_TABLES = ("customers", "products", "orders", "order_items")
INCREMENTAL_TABLES = ("customers", "orders", "order_items")
FX_TABLES = ("fx_rates",)


def _build_filesystem_destination(config: LakehouseConfig):
    return dlt.destinations.filesystem(
        bucket_url=config.bronze_bucket_url,
        credentials=config.dlt_s3_credentials,
        layout="{table_name}/{load_id}.{file_id}.{ext}",
    )


def run_ecommerce_ingestion(config: LakehouseConfig | None = None) -> dict[str, Any]:
    """Executa carga Bronze (backfill na 1a execução, incremental + CDC nas seguintes) e versiona no Iceberg."""
    cfg = config or load_config()
    state_dir = Path(cfg.dlt_state_dir)
    state_dir.mkdir(parents=True, exist_ok=True)
    cursor_file = state_dir / "ecommerce_cursor.json"

    dataset, next_state, is_initial_backfill = prepare_ecommerce_batch(
        seed=cfg.ecommerce_seed,
        initial_orders=cfg.ecommerce_initial_orders,
        incremental_orders=cfg.ecommerce_incremental_orders,
        state_file=cursor_file,
    )

    pipeline = dlt.pipeline(
        pipeline_name="ecommerce_bronze",
        pipelines_dir=str(state_dir),
        destination=_build_filesystem_destination(cfg),
        dataset_name="ecommerce",
    )
    load_info = pipeline.run(
        ecommerce_source(
            dataset=dataset,
            is_initial_backfill=is_initial_backfill,
        ),
        loader_file_format="parquet",
    )
    load_info.raise_on_failed_jobs()

    latest_load_id = load_info.loads_ids[-1] if load_info.loads_ids else None
    iceberg_results: dict[str, Any] = {}
    for table_name in ECOMMERCE_TABLES:
        use_append = (not is_initial_backfill) and (table_name in INCREMENTAL_TABLES)
        arrow_table = read_bronze_parquet_as_arrow(
            cfg,
            dataset_name="ecommerce",
            table_name=table_name,
            load_id=latest_load_id if use_append else None,
        )
        iceberg_results[table_name] = publish_arrow_to_iceberg(
            config=cfg,
            namespace="bronze",
            table_name=table_name,
            arrow_table=arrow_table,
            mode="append" if use_append else "overwrite",
        )

    save_cursor_state(cursor_file, next_state)

    return {
        "batch_number": next_state["batch_number"],
        "mode": next_state["last_batch_summary"]["mode"],
        "batch_summary": next_state["last_batch_summary"],
        "load_ids": list(load_info.loads_ids),
        "iceberg_tables": iceberg_results,
    }


def run_fx_ingestion(config: LakehouseConfig | None = None) -> dict[str, Any]:
    """Executa carga Bronze de taxas de câmbio via dlt e publica snapshot no Iceberg."""
    cfg = config or load_config()
    state_dir = Path(cfg.dlt_state_dir)
    state_dir.mkdir(parents=True, exist_ok=True)

    pipeline = dlt.pipeline(
        pipeline_name="fx_bronze",
        pipelines_dir=str(state_dir),
        destination=_build_filesystem_destination(cfg),
        dataset_name="fx",
    )
    load_info = pipeline.run(
        fx_rates_source(api_url=cfg.fx_api_url),
        loader_file_format="parquet",
    )
    load_info.raise_on_failed_jobs()

    iceberg_results: dict[str, Any] = {}
    for table_name in FX_TABLES:
        arrow_table = read_bronze_parquet_as_arrow(cfg, "fx", table_name)
        iceberg_results[table_name] = publish_arrow_to_iceberg(
            config=cfg,
            namespace="bronze",
            table_name=table_name,
            arrow_table=arrow_table,
            mode="overwrite",
        )

    return {
        "load_ids": list(load_info.loads_ids),
        "iceberg_tables": iceberg_results,
    }
