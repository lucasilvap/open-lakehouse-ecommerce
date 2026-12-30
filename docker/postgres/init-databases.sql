-- Inicializa bancos isolados no PostgreSQL compartilhado:
-- 1. dagster   -> metadados, runs, logs e schedules do Dagster
-- 2. metabase  -> metadados internos do Metabase
-- 3. analytics -> camada Gold Serving pronta para BI (Metabase)

CREATE DATABASE dagster;
CREATE DATABASE metabase;
CREATE DATABASE analytics;

\connect analytics;

CREATE SCHEMA IF NOT EXISTS gold;
COMMENT ON SCHEMA gold IS 'Camada Gold (Star Schema) sincronizada a partir do Lakehouse após aprovação dos Data Contracts no dbt.';
