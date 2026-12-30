"""Fonte dlt de taxas de câmbio via API pública (Frankfurter) com fallback seguro."""

from __future__ import annotations

import logging
from collections.abc import Iterator
from datetime import UTC, datetime
from typing import Any

import dlt
import requests

LOGGER = logging.getLogger(__name__)

FALLBACK_RATES_FROM_USD: dict[str, float] = {
    "USD": 1.0,
    "BRL": 5.50,
    "EUR": 0.92,
    "GBP": 0.79,
}


def fetch_fx_rates(api_url: str, timeout_sec: int = 10) -> list[dict[str, Any]]:
    """Consulta a API Frankfurter e normaliza taxas em relação ao USD."""
    now_utc = datetime.now(UTC)
    rate_date = now_utc.date().isoformat()
    source_system = "frankfurter_api"
    rates: dict[str, float] = {"USD": 1.0}

    try:
        response = requests.get(api_url, timeout=timeout_sec)
        response.raise_for_status()
        payload = response.json()
        rate_date = str(payload.get("date", rate_date))
        api_rates = payload.get("rates", {})
        for currency, value in api_rates.items():
            rates[str(currency).upper()] = float(value)
    except (requests.RequestException, ValueError, TypeError) as exc:
        LOGGER.warning(
            "Falha ao consultar API pública de câmbio (%s). Aplicando fallback determinístico: %s",
            api_url,
            exc,
        )
        source_system = "fallback_static"
        rates = dict(FALLBACK_RATES_FROM_USD)

    ingested_at = now_utc.isoformat()
    records: list[dict[str, Any]] = []
    for target_currency, rate in sorted(rates.items()):
        records.append(
            {
                "rate_id": f"{rate_date}_USD_{target_currency}",
                "rate_date": rate_date,
                "base_currency": "USD",
                "target_currency": target_currency,
                "rate_per_usd": float(rate),
                "usd_per_unit": round(1.0 / float(rate), 6),
                "source_system": source_system,
                "ingested_at_utc": ingested_at,
            }
        )
    return records


@dlt.source(name="fx")
def fx_rates_source(api_url: str):
    """Fonte dlt para cotações de câmbio utilizadas na normalização financeira."""

    @dlt.resource(name="fx_rates", write_disposition="replace", primary_key="rate_id")
    def fx_rates() -> Iterator[dict[str, Any]]:
        yield from fetch_fx_rates(api_url=api_url)

    return [fx_rates]
