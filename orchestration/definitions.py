"""Definições raiz carregadas pelo Dagster Webserver e Dagster Daemon."""

from __future__ import annotations

from dagster import (
    AssetSelection,
    DefaultScheduleStatus,
    Definitions,
    ScheduleDefinition,
    define_asset_job,
)
from dagster_dbt import DbtCliResource

from orchestration.assets import (
    DBT_PROJECT_DIR,
    bronze_ecommerce_assets,
    bronze_fx_rates_asset,
    gold_iceberg_and_metabase_sync,
    lakehouse_dbt_assets,
)
from orchestration.checks import (
    check_bronze_orders_volume,
    check_gold_orders_freshness,
    check_gold_serving_parity,
)

lakehouse_full_pipeline_job = define_asset_job(
    name="lakehouse_full_pipeline_job",
    selection=AssetSelection.all(),
    description="Executa o fluxo completo: dlt (Bronze) -> Iceberg -> dbt Core (Silver/Gold + contratos/testes) -> Serving (Iceberg Gold + Metabase).",
)

lakehouse_quality_checks_job = define_asset_job(
    name="lakehouse_quality_checks_job",
    selection=AssetSelection.checks(
        check_bronze_orders_volume,
        check_gold_orders_freshness,
        check_gold_serving_parity,
    ),
    description="Executa os 3 Asset Checks customizados de volume (Bronze), freshness (SLA 24h) e paridade entre DuckDB, Iceberg e PostgreSQL.",
)

daily_lakehouse_schedule = ScheduleDefinition(
    name="daily_lakehouse_utc_schedule",
    job=lakehouse_full_pipeline_job,
    cron_schedule="0 6 * * *",
    execution_timezone="UTC",
    default_status=DefaultScheduleStatus.STOPPED,
    description="Agendamento diário às 06:00 UTC (ative manualmente na UI do Dagster quando desejar).",
)

defs = Definitions(
    assets=[
        bronze_ecommerce_assets,
        bronze_fx_rates_asset,
        lakehouse_dbt_assets,
        gold_iceberg_and_metabase_sync,
    ],
    asset_checks=[
        check_bronze_orders_volume,
        check_gold_orders_freshness,
        check_gold_serving_parity,
    ],
    jobs=[lakehouse_full_pipeline_job, lakehouse_quality_checks_job],
    schedules=[daily_lakehouse_schedule],
    resources={
        "dbt": DbtCliResource(
            project_dir=str(DBT_PROJECT_DIR),
            profiles_dir=str(DBT_PROJECT_DIR),
        ),
    },
)
