"""Gera narração neural PT-BR por cena via edge-tts e exporta o manifesto de duração para o Remotion."""

from __future__ import annotations

import asyncio
import json
import math
import re
import subprocess
from pathlib import Path

import edge_tts

VOICE = "pt-BR-AntonioNeural"
RATE = "+4%"
FPS = 30
PADDING_SECONDS = 0.7

SCENES = [
    {
        "id": "intro",
        "file": "scene_01_intro.mp3",
        "title": "Open Lakehouse E-Commerce",
        "subtitle": "Arquitetura de Engenharia de Dados 100% Open Source e Containerizada",
        "narration": (
            "Conheça o Open Lakehouse E-Commerce: um projeto completo de engenharia de dados, "
            "cem por cento open source e totalmente containerizado com Docker Compose."
        ),
    },
    {
        "id": "architecture",
        "file": "scene_02_architecture.mp3",
        "title": "Arquitetura Medallion em Containers",
        "subtitle": "6 serviços integrados em rede Docker dedicada",
        "narration": (
            "Toda a stack roda localmente em seis serviços integrados: RustFS como object storage "
            "compatível com S3, catálogo REST do Apache Iceberg, DuckDB com dbt Core, orquestração "
            "no Dagster, PostgreSQL para serving e Metabase para inteligência de negócios."
        ),
    },
    {
        "id": "rustfs_iceberg",
        "file": "scene_03_rustfs_iceberg.mp3",
        "title": "Ingestão Incremental, CDC e Apache Iceberg",
        "subtitle": "dlt + RustFS S3 + Snapshots versionados com Time Travel",
        "narration": (
            "Na camada Bronze, o dlt extrai pedidos sintéticos e cotações reais de câmbio, gravando "
            "arquivos Parquet no RustFS e versionando cada lote no Apache Iceberg. A partir da segunda "
            "execução, novos pedidos e atualizações de status CDC entram em modo append, habilitando "
            "auditoria histórica com Time Travel entre snapshots."
        ),
    },
    {
        "id": "dbt_quality",
        "file": "scene_04_dbt_quality.mp3",
        "title": "Transformação, Contratos e Testes no dbt Core",
        "subtitle": "Medallion sobre DuckDB com carga incremental delete+insert",
        "narration": (
            "Nas camadas Silver e Gold, o dbt Core sobre DuckDB deduplica os eventos, aplica modelagem "
            "Star Schema com cargas incrementais delete mais insert, reforça Data Contracts obrigatórios "
            "e executa trinta e quatro testes de dados, além de testes unitários com mocks."
        ),
    },
    {
        "id": "dagster",
        "file": "scene_05_dagster.mp3",
        "title": "Orquestração e Observabilidade no Dagster",
        "subtitle": "Lineage ponta a ponta e Asset Checks automáticos",
        "narration": (
            "O Dagster conecta o lineage ponta a ponta, desde cada tabela Bronze até a publicação Gold. "
            "Ele também executa Asset Checks automáticos que validam monotonicidade de volume, SLA de "
            "freshness e paridade exata entre DuckDB, Apache Iceberg e PostgreSQL."
        ),
    },
    {
        "id": "metabase",
        "file": "scene_06_metabase.mp3",
        "title": "Dashboard Executivo Interativo no Metabase",
        "subtitle": "Camada Gold Serving no PostgreSQL com Field Filters dinâmicos",
        "narration": (
            "Na ponta final, o Metabase consome a camada Gold sem contenção de locks, entregando um "
            "dashboard executivo com KPIs em reais e dólares, receita diária, métodos de pagamento, "
            "LTV por segmento e filtros interativos de período, status e segmento de cliente."
        ),
    },
    {
        "id": "cicd_outro",
        "file": "scene_07_cicd_outro.mp3",
        "title": "CI/CD Automatizado no GitHub Actions",
        "subtitle": "Qualidade contínua pronta para portfólio e produção",
        "narration": (
            "Para fechar com padrão de produção, o repositório no GitHub conta com uma esteira "
            "automatizada de CI executando lint com Ruff, testes com Pytest, validação completa do "
            "dbt Core e checagem do Docker Compose. Tudo pronto para clonar e rodar com um único comando."
        ),
    },
]


def get_audio_duration_seconds(path: Path) -> float:
    out = subprocess.check_output(["afinfo", str(path)], text=True)
    match = re.search(r"estimated duration:\s*([0-9.]+)\s*sec", out)
    if not match:
        raise RuntimeError(f"Não foi possível ler a duração de {path}: {out}")
    return float(match.group(1))


async def main() -> None:
    video_root = Path(__file__).resolve().parent.parent
    audio_dir = video_root / "public" / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    manifest_path = video_root / "src" / "audioManifest.json"
    manifest_path.parent.mkdir(parents=True, exist_ok=True)

    manifest_scenes = []
    for scene in SCENES:
        out_file = audio_dir / scene["file"]
        communicate = edge_tts.Communicate(scene["narration"], VOICE, rate=RATE)
        await communicate.save(str(out_file))
        duration_sec = get_audio_duration_seconds(out_file)
        duration_frames = math.ceil((duration_sec + PADDING_SECONDS) * FPS)
        manifest_scenes.append(
            {
                "id": scene["id"],
                "title": scene["title"],
                "subtitle": scene["subtitle"],
                "audioFile": f"audio/{scene['file']}",
                "narration": scene["narration"],
                "audioDurationSec": round(duration_sec, 3),
                "durationInFrames": duration_frames,
            }
        )
        print(f"OK {scene['file']}: {duration_sec:.2f}s ({duration_frames} frames)")

    manifest = {
        "fps": FPS,
        "voice": VOICE,
        "transitionFrames": 18,
        "scenes": manifest_scenes,
    }
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    total_sec = sum(s["durationInFrames"] for s in manifest_scenes) / FPS
    print(f"\nManifesto salvo em {manifest_path} (duração bruta: {total_sec:.1f}s)")


if __name__ == "__main__":
    asyncio.run(main())
