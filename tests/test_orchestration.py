"""Testes unitários da camada de configuração e orquestração Dagster."""

from __future__ import annotations

from dagster import AssetKey

from ingestion.config import load_config
from orchestration.assets import LakehouseDbtTranslator


def test_config_builds_expected_urls() -> None:
    cfg = load_config()
    assert cfg.bronze_bucket_url.startswith("s3://")
    assert cfg.gold_bucket_url.startswith("s3://")
    assert cfg.postgres_analytics_dsn.startswith("postgresql://")
    assert "endpoint_url" in cfg.dlt_s3_credentials


def test_dbt_translator_maps_sources_and_models_correctly() -> None:
    translator = LakehouseDbtTranslator()

    source_props = {
        "resource_type": "source",
        "name": "orders",
        "meta": {"dagster": {"asset_key": ["bronze", "orders"]}},
    }
    assert translator.get_asset_key(source_props) == AssetKey(["bronze", "orders"])

    model_props = {
        "resource_type": "model",
        "name": "fct_orders",
        "fqn": ["open_lakehouse", "marts", "fct_orders"],
    }
    assert translator.get_asset_key(model_props) == AssetKey(["fct_orders"])
    assert translator.get_group_name(model_props) == "gold_marts"

    stg_props = {
        "resource_type": "model",
        "name": "stg_orders",
        "fqn": ["open_lakehouse", "staging", "stg_orders"],
    }
    assert translator.get_group_name(stg_props) == "silver_staging"
