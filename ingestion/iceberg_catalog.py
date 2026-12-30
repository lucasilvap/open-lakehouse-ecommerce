"""Integração com Apache Iceberg REST Catalog sobre MinIO (S3) com append e Time Travel."""

from __future__ import annotations

from typing import Any, Literal

import pyarrow as pa
import pyarrow.parquet as pq
import s3fs
from pyiceberg.catalog import Catalog, load_catalog
from pyiceberg.exceptions import (
    NamespaceAlreadyExistsError,
    NoSuchTableError,
    ServerError,
)

from ingestion.config import LakehouseConfig


def get_iceberg_catalog(config: LakehouseConfig) -> Catalog:
    """Inicializa cliente PyIceberg conectado ao Iceberg REST Catalog."""
    return load_catalog(
        name="lakehouse",
        **{
            "type": "rest",
            "uri": config.iceberg_rest_uri,
            "warehouse": config.iceberg_warehouse,
            "s3.endpoint": config.minio_endpoint,
            "s3.access-key-id": config.minio_access_key,
            "s3.secret-access-key": config.minio_secret_key,
            "s3.region": config.aws_region,
            "s3.path-style-access": "true",
        },
    )


def get_s3_filesystem(config: LakehouseConfig) -> s3fs.S3FileSystem:
    """Retorna cliente S3FileSystem apontando para o MinIO local."""
    return s3fs.S3FileSystem(
        key=config.minio_access_key,
        secret=config.minio_secret_key,
        client_kwargs={
            "endpoint_url": config.minio_endpoint,
            "region_name": config.aws_region,
        },
    )


def read_bronze_parquet_as_arrow(
    config: LakehouseConfig,
    dataset_name: str,
    table_name: str,
    load_id: str | None = None,
) -> pa.Table:
    """Lê arquivos Parquet carregados pelo dlt no MinIO (todos ou apenas de um load_id específico)."""
    fs = get_s3_filesystem(config)
    prefix = f"{config.minio_bucket}/bronze/{dataset_name}/{table_name}"
    pattern = f"{prefix}/{load_id}.*.parquet" if load_id else f"{prefix}/*.parquet"
    parquet_files = sorted(
        path for path in fs.glob(pattern) if not path.endswith("/")
    )
    if not parquet_files:
        raise FileNotFoundError(f"Nenhum arquivo Parquet encontrado em s3://{pattern}")

    tables = [pq.read_table(path, filesystem=fs) for path in parquet_files]
    return pa.concat_tables(tables, promote_options="default")


def publish_arrow_to_iceberg(
    config: LakehouseConfig,
    namespace: str,
    table_name: str,
    arrow_table: pa.Table,
    mode: Literal["append", "overwrite"] = "overwrite",
) -> dict[str, Any]:
    """Cria tabela Iceberg (se ausente) e grava novo snapshot via append ou overwrite."""
    catalog = get_iceberg_catalog(config)
    existing_namespaces = {ns[0] for ns in catalog.list_namespaces() if ns}
    if namespace not in existing_namespaces:
        try:
            catalog.create_namespace(namespace)
        except (NamespaceAlreadyExistsError, ServerError):
            refreshed = {ns[0] for ns in catalog.list_namespaces() if ns}
            if namespace not in refreshed:
                raise

    identifier = f"{namespace}.{table_name}"
    try:
        iceberg_table = catalog.load_table(identifier)
        with iceberg_table.update_schema() as schema_update:
            schema_update.union_by_name(arrow_table.schema)
    except NoSuchTableError:
        iceberg_table = catalog.create_table(
            identifier=identifier,
            schema=arrow_table.schema,
        )

    if mode == "append":
        iceberg_table.append(arrow_table)
    else:
        iceberg_table.overwrite(arrow_table)

    snapshot = iceberg_table.current_snapshot()
    total_snapshots = len(list(iceberg_table.snapshots()))
    return {
        "table_identifier": identifier,
        "write_mode": mode,
        "rows_written": arrow_table.num_rows,
        "row_count": arrow_table.num_rows,
        "columns": arrow_table.column_names,
        "snapshot_id": snapshot.snapshot_id if snapshot else None,
        "total_snapshots": total_snapshots,
        "metadata_location": iceberg_table.metadata_location,
    }
