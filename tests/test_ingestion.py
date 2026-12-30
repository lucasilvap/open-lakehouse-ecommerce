"""Testes unitários rápidos da camada de ingestão (backfill inicial + incremental CDC)."""

from __future__ import annotations

from pathlib import Path

from ingestion.sources.ecommerce import (
    _generate_ecommerce_dataset,
    prepare_ecommerce_batch,
    save_cursor_state,
)
from ingestion.sources.fx_rates import FALLBACK_RATES_FROM_USD, fetch_fx_rates


def test_ecommerce_generator_is_deterministic_and_referentially_valid() -> None:
    ds1 = _generate_ecommerce_dataset(seed=42, num_orders=40)
    ds2 = _generate_ecommerce_dataset(seed=42, num_orders=40)

    assert len(ds1["orders"]) == 40
    assert len(ds1["customers"]) >= 80
    assert len(ds1["products"]) == 15
    assert len(ds1["order_items"]) >= 40

    assert [o["order_id"] for o in ds1["orders"]] == [o["order_id"] for o in ds2["orders"]]
    assert [o["currency"] for o in ds1["orders"]] == [o["currency"] for o in ds2["orders"]]

    customer_ids = {c["customer_id"] for c in ds1["customers"]}
    product_ids = {p["product_id"] for p in ds1["products"]}
    order_ids = {o["order_id"] for o in ds1["orders"]}

    assert all(o["customer_id"] in customer_ids for o in ds1["orders"])
    assert all(i["order_id"] in order_ids for i in ds1["order_items"])
    assert all(i["product_id"] in product_ids for i in ds1["order_items"])


def test_ecommerce_incremental_batch_produces_new_orders_and_cdc_updates(tmp_path: Path) -> None:
    state_file = tmp_path / "ecommerce_cursor.json"

    batch1, state1, is_initial1 = prepare_ecommerce_batch(
        seed=42,
        initial_orders=60,
        incremental_orders=15,
        state_file=state_file,
    )
    assert is_initial1 is True
    assert state1["batch_number"] == 1
    assert len(batch1["orders"]) == 60
    save_cursor_state(state_file, state1)

    batch2, state2, is_initial2 = prepare_ecommerce_batch(
        seed=42,
        initial_orders=60,
        incremental_orders=15,
        state_file=state_file,
    )
    assert is_initial2 is False
    assert state2["batch_number"] == 2
    assert state2["last_order_num"] == 75
    assert state2["last_batch_summary"]["new_orders"] == 15
    assert state2["last_batch_summary"]["cdc_status_updates"] > 0
    assert len(batch2["orders"]) == 15 + state2["last_batch_summary"]["cdc_status_updates"]


def test_fx_rates_fallback_when_endpoint_is_unreachable() -> None:
    rows = fetch_fx_rates(api_url="http://127.0.0.1:1/unreachable", timeout_sec=1)
    currencies = {r["target_currency"]: r["rate_per_usd"] for r in rows}

    assert set(currencies.keys()) == set(FALLBACK_RATES_FROM_USD.keys())
    assert currencies["USD"] == 1.0
    assert all(r["source_system"] == "fallback_static" for r in rows)
