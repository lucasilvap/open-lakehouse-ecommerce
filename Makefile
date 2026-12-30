.PHONY: help up down restart logs ps build dbt-parse dbt-unit-test dbt-build dbt-full-refresh materialize checks ci-dbt time-travel duck-sql clean-volumes

help: ## Lista comandos disponíveis do projeto
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2}'

build: ## Constrói a imagem da plataforma de dados (Dagster + dlt + dbt + DuckDB)
	docker compose build

up: ## Sobe toda a stack containerizada em background
	docker compose up -d --build

down: ## Para e remove containers mantendo os volumes persistentes
	docker compose down

restart: ## Reinicia todos os serviços
	docker compose restart

ps: ## Exibe o status e healthchecks dos containers
	docker compose ps

logs: ## Acompanha logs de todos os serviços
	docker compose logs -f --tail=100

materialize: ## Executa o pipeline ponta a ponta (Bronze -> Iceberg -> dbt -> Gold Serving)
	docker compose exec dagster-webserver dagster asset materialize \
		--select "*" \
		-m orchestration.definitions

dbt-parse: ## Valida compilação e sintaxe do projeto dbt Core
	docker compose exec dagster-webserver dbt parse \
		--project-dir /opt/dagster/app/transform \
		--profiles-dir /opt/dagster/app/transform

dbt-unit-test: ## Executa apenas os testes unitários (mocks) do dbt Core
	docker compose exec dagster-webserver dbt test \
		--select "test_type:unit" \
		--project-dir /opt/dagster/app/transform \
		--profiles-dir /opt/dagster/app/transform

dbt-build: ## Executa modelos (modo incremental), contratos de dados e testes no dbt Core
	docker compose exec dagster-webserver dbt build \
		--project-dir /opt/dagster/app/transform \
		--profiles-dir /opt/dagster/app/transform

dbt-full-refresh: ## Reprocessa integralmente modelos incrementais do dbt Core
	docker compose exec dagster-webserver dbt build --full-refresh \
		--project-dir /opt/dagster/app/transform \
		--profiles-dir /opt/dagster/app/transform

time-travel: ## Compara snapshots históricos (Time Travel) no Apache Iceberg
	docker compose exec dagster-webserver python -m ingestion.time_travel --tables bronze.orders gold.fct_orders

checks: ## Executa os Asset Checks de freshness, volume e paridade no Dagster
	docker compose exec dagster-webserver dagster job execute \
		-m orchestration.definitions \
		-j lakehouse_quality_checks_job

ci-dbt: ## Executa a suíte completa de CI do dbt (backfill + incremental CDC + unit tests)
	docker compose exec dagster-webserver python scripts/ci_dbt_unit_tests.py

duck-sql: ## Abre sessão interativa Python/DuckDB conectada ao Lakehouse
	docker compose exec dagster-webserver python -c "\
		import duckdb, os; \
		con = duckdb.connect(os.environ['DUCKDB_PATH'], read_only=True); \
		print(con.sql('SHOW ALL TABLES').fetchall())"

clean-volumes: ## Remove containers e volumes locais (apaga dados persistidos)
	docker compose down -v
