"""Configurações centralizadas do Lakehouse carregadas via variáveis de ambiente."""

from __future__ import annotations

import os
from dataclasses import dataclass


@dataclass(frozen=True)
class LakehouseConfig:
    minio_endpoint: str
    minio_access_key: str
    minio_secret_key: str
    minio_bucket: str
    aws_region: str
    iceberg_rest_uri: str
    iceberg_warehouse: str
    duckdb_path: str
    dlt_state_dir: str
    postgres_host: str
    postgres_port: int
    postgres_user: str
    postgres_password: str
    postgres_analytics_db: str
    ecommerce_seed: int
    ecommerce_initial_orders: int
    ecommerce_incremental_orders: int
    fx_api_url: str

    @property
    def bronze_bucket_url(self) -> str:
        return f"s3://{self.minio_bucket}/bronze"

    @property
    def gold_bucket_url(self) -> str:
        return f"s3://{self.minio_bucket}/gold"

    @property
    def postgres_analytics_dsn(self) -> str:
        return (
            f"postgresql://{self.postgres_user}:{self.postgres_password}"
            f"@{self.postgres_host}:{self.postgres_port}/{self.postgres_analytics_db}"
        )

    @property
    def dlt_s3_credentials(self) -> dict[str, str]:
        return {
            "aws_access_key_id": self.minio_access_key,
            "aws_secret_access_key": self.minio_secret_key,
            "endpoint_url": self.minio_endpoint,
            "region_name": self.aws_region,
        }


def load_config() -> LakehouseConfig:
    return LakehouseConfig(
        minio_endpoint=os.getenv(
            "S3_ENDPOINT",
            os.getenv("MINIO_ENDPOINT", "http://rustfs:9000"),
        ),
        minio_access_key=os.getenv(
            "S3_ACCESS_KEY",
            os.getenv("MINIO_ROOT_USER", "rustfsadmin"),
        ),
        minio_secret_key=os.getenv(
            "S3_SECRET_KEY",
            os.getenv("MINIO_ROOT_PASSWORD", "rustfs_dev_pass"),
        ),
        minio_bucket=os.getenv(
            "S3_BUCKET",
            os.getenv("MINIO_BUCKET", "lakehouse"),
        ),
        aws_region=os.getenv("AWS_REGION", "us-east-1"),
        iceberg_rest_uri=os.getenv("ICEBERG_REST_URI", "http://iceberg-rest:8181"),
        iceberg_warehouse=os.getenv("ICEBERG_WAREHOUSE", "s3://lakehouse/warehouse"),
        duckdb_path=os.getenv("DUCKDB_PATH", "/data/warehouse/lakehouse_rustfs.duckdb"),
        dlt_state_dir=os.getenv("DLT_STATE_DIR", "/data/warehouse/dlt_state_rustfs"),
        postgres_host=os.getenv("POSTGRES_HOST", "postgres"),
        postgres_port=int(os.getenv("POSTGRES_PORT", "5432")),
        postgres_user=os.getenv("POSTGRES_USER", "lakehouse"),
        postgres_password=os.getenv("POSTGRES_PASSWORD", "lakehouse_dev_pass"),
        postgres_analytics_db=os.getenv("POSTGRES_ANALYTICS_DB", "analytics"),
        ecommerce_seed=int(os.getenv("ECOMMERCE_SEED", "42")),
        ecommerce_initial_orders=int(os.getenv("ECOMMERCE_INITIAL_ORDERS", "500")),
        ecommerce_incremental_orders=int(os.getenv("ECOMMERCE_INCREMENTAL_ORDERS", "50")),
        fx_api_url=os.getenv(
            "FX_API_URL",
            "https://api.frankfurter.app/latest?from=USD&to=BRL,EUR,GBP",
        ),
    )
