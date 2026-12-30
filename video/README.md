# Vídeo Animado em Remotion (`Open Lakehouse E-Commerce`)

Composição Full HD (`1920x1080`, 30 fps) combinando 6 capítulos em desenho vetorial animado (personagens Lucas e Bia explicando `Docker`, `dlt`, `Parquet`, `CDC`, `Snapshot`, `Time Travel`, `DuckDB`, `dbt Core`, `Data Contracts`, `Star Schema`, `Dagster Lineage`, `SLA de Freshness`, `Paridade`, `LTV` e `CI/CD`) com 5 pontes narradas "Na Prática" mostrando o pedido `ORD-501` nas aplicações reais (`RustFS`, `SQL Gold`, `Dagster`, `Metabase` e `GitHub Actions`).

## Como reproduzir

```bash
cd video
npm install
python3 -m venv .venv && .venv/bin/pip install edge-tts
npm run generate-audio
npm run render:story
```

Para abrir o editor interativo do Remotion Studio:

```bash
npm run dev
```

O arquivo MP4 renderizado é salvo em `video/out/open-lakehouse-historinha.mp4` (ignorado pelo `.gitignore`).
