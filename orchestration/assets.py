"""Assets Dagster conectando Bronze (dlt + Iceberg), Silver/Gold (dbt Core) e Serving (Iceberg + Metabase)."""

import subprocess
from collections.abc import Mapping
from pathlib import Path
from typing import Any

from dagster import (
    AssetExecutionContext,
    AssetKey,
    AssetSpec,
    MaterializeResult,
    MetadataValue,
    asset,
    multi_asset,
)
from dagster_dbt import DagsterDbtTranslator, DbtCliResource, DbtProject, dbt_assets

from ingestion.pipelines import ECOMMERCE_TABLES, run_ecommerce_ingestion, run_fx_ingestion
from orchestration.serving import GOLD_TABLES, sync_gold_tables

DBT_PROJECT_DIR = Path(__file__).resolve().parent.parent / "transform"
dbt_project = DbtProject(project_dir=DBT_PROJECT_DIR, profiles_dir=DBT_PROJECT_DIR)


def ensure_dbt_manifest() -> Path:
    """Garante que o manifest.json do dbt exista mesmo em containers com volume bind-mounted."""
    if not dbt_project.manifest_path.exists():
        subprocess.run(
            [
                "dbt",
                "parse",
                "--project-dir",
                str(DBT_PROJECT_DIR),
                "--profiles-dir",
                str(DBT_PROJECT_DIR),
            ],
            check=True,
        )
    return dbt_project.manifest_path


class LakehouseDbtTranslator(DagsterDbtTranslator):
    """Mapeia modelos e fontes dbt com chaves e grupos explícitos na UI do Dagster."""

    def get_asset_key(self, dbt_resource_props: Mapping[str, Any]) -> AssetKey:
        resource_type = dbt_resource_props.get("resource_type")
        if resource_type == "source":
            meta_key = (
                dbt_resource_props.get("meta", {})
                .get("dagster", {})
                .get("asset_key")
            )
            if meta_key:
                return AssetKey(meta_key)
        return AssetKey([dbt_resource_props["name"]])

    def get_group_name(self, dbt_resource_props: Mapping[str, Any]) -> str | None:
        fqn = dbt_resource_props.get("fqn", [])
        if "staging" in fqn:
            return "silver_staging"
        if "intermediate" in fqn:
            return "silver_intermediate"
        if "marts" in fqn:
            return "gold_marts"
        return "dbt_models"


@multi_asset(
    specs=[
        AssetSpec(
            key=["bronze", table_name],
            group_name="bronze_ingestion",
            kinds={"dlt", "iceberg"},
            description=f"Tabela Bronze '{table_name}' ingerida via dlt em Parquet no MinIO e versionada no Apache Iceberg.",
        )
        for table_name in ECOMMERCE_TABLES
    ],
    name="bronze_ecommerce_ingestion",
)
def bronze_ecommerce_assets():
    summary = run_ecommerce_ingestion()
    for table_name in ECOMMERCE_TABLES:
        info = summary["iceberg_tables"][table_name]
        yield MaterializeResult(
            asset_key=["bronze", table_name],
            metadata={
                "batch_number": MetadataValue.int(summary["batch_number"]),
                "ingestion_mode": MetadataValue.text(summary["mode"]),
                "write_mode": MetadataValue.text(info["write_mode"]),
                "load_ids": MetadataValue.json(summary["load_ids"]),
                "rows_written": MetadataValue.int(info["rows_written"]),
                "iceberg_table": MetadataValue.text(info["table_identifier"]),
                "iceberg_snapshot_id": MetadataValue.text(str(info["snapshot_id"])),
                "total_snapshots": MetadataValue.int(info["total_snapshots"]),
            },
        )


@asset(
    key_prefix=["bronze"],
    name="fx_rates",
    group_name="bronze_ingestion",
    kinds={"dlt", "iceberg"},
    description="Coleta taxas de câmbio na API pública Frankfurter via dlt, grava no MinIO e registra snapshot no Apache Iceberg.",
)
def bronze_fx_rates_asset() -> MaterializeResult:
    summary = run_fx_ingestion()
    fx_info = summary["iceberg_tables"]["fx_rates"]
    return MaterializeResult(
        metadata={
            "load_ids": MetadataValue.json(summary["load_ids"]),
            "rows": MetadataValue.int(fx_info["row_count"]),
            "iceberg_table": MetadataValue.text(fx_info["table_identifier"]),
            "iceberg_snapshot_id": MetadataValue.text(str(fx_info["snapshot_id"])),
        }
    )


@dbt_assets(
    manifest=ensure_dbt_manifest(),
    dagster_dbt_translator=LakehouseDbtTranslator(),
)
def lakehouse_dbt_assets(context: AssetExecutionContext, dbt: DbtCliResource):
    yield from dbt.cli(["build"], context=context).stream()


@asset(
    key_prefix=["serving"],
    name="gold_iceberg_and_metabase_sync",
    deps=[AssetKey([table_name]) for table_name in GOLD_TABLES],
    group_name="gold_serving",
    kinds={"iceberg", "postgres"},
    description="Publica os marts Gold validados no catálogo Apache Iceberg e sincroniza o schema analytics.gold no PostgreSQL para o Metabase.",
)
def gold_iceberg_and_metabase_sync() -> MaterializeResult:
    sync_summary = sync_gold_tables()
    total_rows = sum(item["rows_synced"] for item in sync_summary.values())
    return MaterializeResult(
        metadata={
            "tables_synced": MetadataValue.json(sync_summary),
            "total_gold_rows": MetadataValue.int(total_rows),
        }
    )
