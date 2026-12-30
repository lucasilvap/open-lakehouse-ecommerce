FROM python:3.11-slim-bookworm AS base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    DAGSTER_HOME=/opt/dagster/dagster_home \
    PYTHONPATH=/opt/dagster/app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    git \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /opt/dagster/app

# Instala dependências primeiro para aproveitar cache de camadas Docker
COPY pyproject.toml ./
RUN pip install --upgrade pip && pip install .

# Pré-instala extensões DuckDB necessárias no container (httpfs, iceberg, postgres)
RUN python -c "import duckdb; con = duckdb.connect(); \
    con.execute('INSTALL httpfs; INSTALL iceberg; INSTALL postgres;'); \
    con.close()"

# Copia o código-fonte do projeto
COPY ingestion ./ingestion
COPY transform ./transform
COPY orchestration ./orchestration
COPY dagster_home ./dagster_home

# Prepara diretórios de runtime e compila o manifest inicial do dbt para o Dagster
RUN mkdir -p /opt/dagster/dagster_home /data/warehouse \
    && cp /opt/dagster/app/dagster_home/dagster.yaml /opt/dagster/dagster_home/dagster.yaml \
    && cp /opt/dagster/app/dagster_home/workspace.yaml /opt/dagster/dagster_home/workspace.yaml \
    && dbt parse --project-dir /opt/dagster/app/transform --profiles-dir /opt/dagster/app/transform

EXPOSE 3000
