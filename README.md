# Open Lakehouse E-Commerce (Stack Open Source Containerizada)

Projeto completo de Engenharia de Dados 100% open source e containerizado com Docker Compose, aplicando arquitetura **Medallion (Bronze -> Silver -> Gold)**, governança com **Apache Iceberg**, modelagem **Star Schema** com **Data Contracts** e **Testes Unitários** no **dbt Core**, orquestração orientada a assets no **Dagster** e BI no **Metabase**.

## Arquitetura

```mermaid
flowchart LR
    subgraph Sources["Fontes de Dados"]
        S1["Gerador E-commerce (Clientes, Produtos, Pedidos, Itens)"]
        S2["API Pública Frankfurter (Câmbio USD/BRL/EUR/GBP)"]
    end

    subgraph Ingestion["Ingestão e Armazenamento (Bronze)"]
        DLT["dlt (Python)"]
        RUSTFS["RustFS (S3-compatible)"]
        ICE_B["Apache Iceberg REST Catalog (bronze.*)"]
    end

    subgraph Transform["Transformação e Qualidade (Silver e Gold)"]
        DBT["dbt Core + DuckDB (Staging -> Intermediate -> Marts)"]
        TESTS["Data Contracts + Unit Tests + Data Tests"]
    end

    subgraph Serving["Serving e BI"]
        ICE_G["Apache Iceberg (gold.*)"]
        PG["PostgreSQL (analytics.gold.*)"]
        MB["Metabase (Dashboards)"]
    end

    S1 --> DLT
    S2 --> DLT
    DLT --> RUSTFS
    RUSTFS --> ICE_B
    RUSTFS --> DBT
    DBT --> TESTS
    TESTS --> ICE_G
    TESTS --> PG
    PG --> MB
```

## Stack de Ferramentas

| Camada | Tecnologia Open Source | Papel no Projeto |
| :--- | :--- | :--- |
| **Object Storage** | RustFS (Apache 2.0) | Armazenamento S3 em Rust para arquivos Parquet (Bronze), tabelas Iceberg e preview no Console |
| **Table Format / Catálogo** | Apache Iceberg + REST Catalog | Versionamento de snapshots ACID nas camadas `bronze.*` e `gold.*` |
| **Ingestão** | dlt (Data Load Tool) | Extração e carga tipada em Parquet no MinIO com estado e idempotência |
| **Engine Analítica** | DuckDB | Processamento vetorizado de alta velocidade lendo direto do MinIO |
| **Transformação e Qualidade** | dbt Core (`dbt-duckdb`) | Medallion, Star Schema, Data Contracts (`enforced: true`) e Unit Tests |
| **Orquestração** | Dagster (Webserver + Daemon) | Grafo de lineage completo (`dlt` -> `dbt` -> `Iceberg/Serving`) e schedules |
| **Metadados e Serving** | PostgreSQL 16 | Bancos isolados: `dagster`, `metabase` e `analytics` (camada Gold para BI) |
| **BI e Visualização** | Metabase | Dashboards executivos conectados sem contenção de lock à camada Gold |

## Estrutura do Repositório

```text
open-lakehouse-ecommerce/
├── .github/workflows/ci.yml        # Esteira CI (Ruff, Pytest, dbt CI, Docker Compose)
├── docker-compose.yml              # Orquestração completa dos 7 serviços
├── docker/
│   ├── Dockerfile                  # Imagem Python 3.11 (Dagster + dlt + dbt + DuckDB + PyIceberg)
│   └── postgres/init-databases.sql # Criação automática dos bancos dagster, metabase e analytics
├── dagster_home/
│   ├── dagster.yaml                # Storage PostgreSQL e run coordinator do Dagster
│   └── workspace.yaml              # Ponto de entrada do módulo de assets
├── ingestion/
│   ├── config.py                   # Configurações S3/RustFS/Iceberg via variáveis de ambiente
│   ├── iceberg_catalog.py          # Cliente PyIceberg com append, overwrite e union_by_name
│   ├── pipelines.py                # Pipelines dlt (backfill + incremental CDC) -> RustFS -> Iceberg
│   ├── time_travel.py              # Auditoria CLI de snapshots históricos (Time Travel)
│   └── sources/
│       ├── ecommerce.py            # Fonte determinística com backfill e eventos CDC
│       └── fx_rates.py             # Fonte API pública Frankfurter com fallback seguro
├── transform/                      # Projeto dbt Core + DuckDB (targets dev e ci)
│   ├── dbt_project.yml
│   ├── profiles.yml
│   ├── macros/generate_schema_name.sql
│   ├── models/
│   │   ├── groups.yml
│   │   ├── staging/                # Views 1:1 tipadas em UTC com deduplicação (qualify row_number)
│   │   ├── intermediate/           # Enriquecimento de itens, câmbio e margem + Unit Test
│   │   └── marts/                  # Star Schema incremental (delete+insert) + Data Contracts + Unit Test
│   └── tests/                      # Teste singular de receita líquida não negativa
├── orchestration/
│   ├── assets.py                   # Assets Dagster (@multi_asset Bronze + dbt_assets + Serving)
│   ├── checks.py                   # Asset Checks (monotonicidade Bronze, freshness SLA, paridade Gold)
│   ├── serving.py                  # Publicação Gold no Apache Iceberg e sync para PostgreSQL
│   └── definitions.py              # Jobs (pipeline + checks), schedule diário UTC e recursos
├── scripts/
│   └── ci_dbt_unit_tests.py        # Runner CI do dbt (backfill + incremental CDC sem S3 externo)
├── docs/
│   └── metabase_queries.sql        # Consultas SQL com Field Filters para o dashboard executivo
├── tests/
│   ├── test_ingestion.py           # Testes unitários de backfill, incremental CDC e FX fallback
│   └── test_orchestration.py       # Testes unitários de configuração e tradutor Dagster/dbt
├── LICENSE                         # Licença MIT
├── Makefile                        # Atalhos operacionais
└── pyproject.toml
```

## Como Executar

### 1. Subir a stack containerizada

```bash
cp -n .env.example .env
make up
make ps
```

### 2. Acessar as interfaces locais

| Serviço | URL | Credenciais padrão (`.env`) |
| :--- | :--- | :--- |
| **Dagster UI** | http://localhost:3000 | Sem autenticação local |
| **Metabase** | http://localhost:3001 | Criar usuário admin no primeiro acesso |
| **RustFS Console** | http://localhost:9001 | `rustfsadmin` / `rustfs_dev_pass` |
| **Iceberg REST API** | http://localhost:8181/v1/config | API interna REST |

### 3. Materializar o pipeline ponta a ponta

Pela UI do Dagster (`http://localhost:3000` -> **Assets** -> **Materialize all**) ou pelo terminal:

```bash
make materialize
```

### 4. Carga incremental, CDC e Time Travel no Apache Iceberg

A partir da segunda execução (`make materialize` ou via UI do Dagster):
- O `dlt` gera um novo lote incremental (`ECOMMERCE_INCREMENTAL_ORDERS=50`) com novos clientes, novos pedidos e eventos CDC de atualização de status (`processing`/`shipped` -> `completed`), gravando novos arquivos Parquet no MinIO (`append`) e novos snapshots no Iceberg (`bronze.*`).
- O `dbt Core` deduplica a camada Staging (`qualify row_number()`) e processa `fct_orders` e `fct_daily_revenue` de forma incremental (`delete+insert`), recalculando apenas pedidos novos/atualizados e datas afetadas por CDC.
- O catálogo Iceberg aplica evolução de schema (`union_by_name`) e versiona os marts `gold.*` a cada execução.

Para auditar os snapshots e comparar o estado anterior vs atual com **Time Travel**:

```bash
make time-travel
```

### 5. Executar apenas testes do dbt Core

```bash
# Testes unitários isolados com mocks
make dbt-unit-test

# Build incremental completo com modelos, Data Contracts e testes de dados
make dbt-build

# Reprocessamento integral (full refresh) dos modelos incrementais
make dbt-full-refresh
```

### 6. Observabilidade (Asset Checks) e CI/CD

O projeto inclui 3 **Asset Checks** no Dagster (`orchestration/checks.py`) para monitoramento contínuo:
- `bronze_orders_volume_monotonicity`: valida que o snapshot atual de `bronze.orders` no Iceberg não está vazio nem regrediu em volume.
- `gold_orders_freshness_sla`: verifica se o último `updated_at_utc` da camada Gold está dentro do SLA de 24h UTC.
- `gold_cross_engine_parity`: audita paridade exata de linhas e receita BRL entre DuckDB, Apache Iceberg e PostgreSQL Serving.

Para executar os checks e a esteira local de CI do dbt:

```bash
make checks
make ci-dbt
```

O workflow [ci.yml](.github/workflows/ci.yml) automatiza no GitHub Actions:
- Lint (`ruff`) e testes unitários (`pytest`)
- Validação completa do dbt (`dbt parse`, backfill, carga incremental CDC, Data Contracts e Unit Tests) via target `ci` sem depender de MinIO
- Validação estrutural do `docker-compose.yml`

### 7. Conectar o Metabase à camada Gold

No assistente inicial do Metabase (`http://localhost:3001`), adicione um banco **PostgreSQL**:

- **Host**: `postgres`
- **Port**: `5432`
- **Database name**: `analytics`
- **Username**: `lakehouse`
- **Password**: `lakehouse_dev_pass`

Depois disso, utilize as consultas parametrizadas com Field Filters em [docs/metabase_queries.sql](docs/metabase_queries.sql) para montar o dashboard executivo com filtros interativos de **Período** (`order_date_utc`), **Status do Pedido** (`order_status`) e **Segmento de Cliente** (`customer_segment`).
