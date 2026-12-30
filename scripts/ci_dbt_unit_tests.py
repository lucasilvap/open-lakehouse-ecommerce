"""Executa validação CI ponta a ponta do dbt Core (backfill + incremental + contratos + unit tests) sem MinIO."""

from __future__ import annotations

import os
import subprocess
import tempfile
from pathlib import Path

import pyarrow as pa
import pyarrow.parquet as pq

from ingestion.sources.ecommerce import prepare_ecommerce_batch, save_cursor_state
from ingestion.sources.fx_rates import FALLBACK_RATES_FROM_USD


def _write_batch_parquet(base_dir: Path, dataset: dict[str, list[dict]], batch_tag: str) -> None:
    for table_name, rows in dataset.items():
        table_dir = base_dir / "ecommerce" / table_name
        table_dir.mkdir(parents=True, exist_ok=True)
        pq.write_table(pa.Table.from_pylist(rows), table_dir / f"{batch_tag}.parquet")


def _write_fx_parquet(base_dir: Path) -> None:
    fx_dir = base_dir / "fx" / "fx_rates"
    fx_dir.mkdir(parents=True, exist_ok=True)
    rows = [
        {
            "rate_id": f"2026-09-01_USD_{cur}",
            "rate_date": "2026-09-01",
            "base_currency": "USD",
            "target_currency": cur,
            "rate_per_usd": float(rate),
            "usd_per_unit": round(1.0 / float(rate), 6),
            "source_system": "ci_fixture",
            "ingested_at_utc": "2026-09-01T10:00:00+00:00",
        }
        for cur, rate in FALLBACK_RATES_FROM_USD.items()
    ]
    pq.write_table(pa.Table.from_pylist(rows), fx_dir / "fx_ci.parquet")


def run_dbt_ci() -> None:
    project_root = Path(__file__).resolve().parent.parent
    transform_dir = project_root / "transform"

    with tempfile.TemporaryDirectory(prefix="lakehouse_dbt_ci_") as tmp:
        tmp_path = Path(tmp)
        bronze_dir = tmp_path / "bronze"
        cursor_file = tmp_path / "cursor.json"
        ci_duckdb = tmp_path / "ci.duckdb"

        # 1. Gera Lote 1 (backfill) + FX fixtures em Parquet local
        batch1, state1, _ = prepare_ecommerce_batch(
            seed=42,
            initial_orders=40,
            incremental_orders=10,
            state_file=cursor_file,
        )
        _write_batch_parquet(bronze_dir, batch1, "batch_001")
        _write_fx_parquet(bronze_dir)
        save_cursor_state(cursor_file, state1)

        env = os.environ.copy()
        env["DBT_TARGET"] = "ci"
        env["CI_DUCKDB_PATH"] = str(ci_duckdb)
        env["BRONZE_BASE_PATH"] = str(bronze_dir)
        env["DBT_TARGET_PATH"] = str(tmp_path / "target")

        dbt_base = [
            "dbt",
            "--no-use-colors",
        ]

        print("=== [CI 1/3] dbt parse ===")
        subprocess.run(
            [*dbt_base, "parse", "--project-dir", str(transform_dir), "--profiles-dir", str(transform_dir)],
            env=env,
            check=True,
        )

        print("=== [CI 2/3] dbt build (Lote 1: backfill + contratos + data tests + unit tests) ===")
        subprocess.run(
            [*dbt_base, "build", "--project-dir", str(transform_dir), "--profiles-dir", str(transform_dir)],
            env=env,
            check=True,
        )

        # 2. Gera Lote 2 (incremental + CDC) e reexecuta dbt build em modo incremental
        batch2, state2, _ = prepare_ecommerce_batch(
            seed=42,
            initial_orders=40,
            incremental_orders=10,
            state_file=cursor_file,
        )
        _write_batch_parquet(bronze_dir, batch2, "batch_002")
        save_cursor_state(cursor_file, state2)

        print("=== [CI 3/3] dbt build (Lote 2: incremental + CDC + unit tests isolados) ===")
        subprocess.run(
            [*dbt_base, "build", "--project-dir", str(transform_dir), "--profiles-dir", str(transform_dir)],
            env=env,
            check=True,
        )
        subprocess.run(
            [
                *dbt_base,
                "test",
                "--select",
                "test_type:unit",
                "--project-dir",
                str(transform_dir),
                "--profiles-dir",
                str(transform_dir),
            ],
            env=env,
            check=True,
        )
        print("CI dbt finalizado com sucesso: backfill, incremental CDC, Data Contracts e Unit Tests aprovados.")


if __name__ == "__main__":
    run_dbt_ci()
