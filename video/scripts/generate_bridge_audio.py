"""Gera narrações curtas PT-BR para as 5 pontes Túnel de Dados e exporta bridgeManifest.json."""

from __future__ import annotations

import asyncio
import json
import math
import re
import subprocess
from pathlib import Path

import edge_tts

FPS = 30
LEAD_IN_SEC = 0.75   # espaço para o swoosh do portal antes da voz
TAIL_HOLD_SEC = 1.65 # tempo extra calmo para o espectador ler a tela real

BRIDGE_NARRATIONS = [
    {
        "stageNumber": 1,
        "speaker": "bia",
        "voice": "pt-BR-ThalitaMultilingualNeural",
        "rate": "+0%",
        "pitch": "+0Hz",
        "displayText": "Olha na prática: o pedido ORD-501 virou Parquet e já aparece organizado no Console do RustFS!",
        "spokenText": "Olha na prática: o pedido ó érre dê quinhentos e um virou Parquê, e já aparece organizado no Console do Râst Éfe Ésse!",
    },
    {
        "stageNumber": 2,
        "speaker": "narrador",
        "voice": "pt-BR-AntonioNeural",
        "rate": "-1%",
        "pitch": "-2Hz",
        "displayText": "Na tabela Gold do DuckDB, o update CDC já atualizou o status e converteu o valor para dólar e real, com 46 testes aprovados.",
        "spokenText": "Na tabela Gôuld do Dáqui Dê Bê, o âp-dêite cê dê cê já atualizou o istátus e converteu o valor pra dólar e real, com quarenta e seis testes aprovados.",
    },
    {
        "stageNumber": 3,
        "speaker": "bia",
        "voice": "pt-BR-ThalitaMultilingualNeural",
        "rate": "+0%",
        "pitch": "+0Hz",
        "displayText": "Aqui no Dagster você acompanha toda a árvore verde de linhagem e os três Asset Checks passando ao vivo!",
        "spokenText": "Aqui no Déguister você acompanha toda a árvore verde de linhagem e os três Ésset Chéques passando ao vivo!",
    },
    {
        "stageNumber": 4,
        "speaker": "narrador",
        "voice": "pt-BR-AntonioNeural",
        "rate": "-1%",
        "pitch": "-2Hz",
        "displayText": "E no Metabase, o novo pedido já entra nos gráficos na hora: 380 pedidos válidos e mais de dois milhões de reais!",
        "spokenText": "E no Méta-bêise, o novo pedido já entra nos gráficos na hora: trezentos e oitenta pedidos válidos e mais de dois milhões de reais!",
    },
    {
        "stageNumber": 5,
        "speaker": "bia",
        "voice": "pt-BR-ThalitaMultilingualNeural",
        "rate": "+0%",
        "pitch": "+0Hz",
        "displayText": "Por fim, cada push dispara o GitHub Actions e garante os três jobs verdes antes de publicar!",
        "spokenText": "Por fim, cada pâsh dispara o Guit Râbi Éctchons e garante os três djóbs verdes antes de publicar!",
    },
]


def get_audio_duration_seconds(path: Path) -> float:
    out = subprocess.check_output(["afinfo", str(path)], text=True)
    match = re.search(r"estimated duration:\s*([0-9.]+)\s*sec", out)
    if not match:
        raise RuntimeError(f"Não foi possível ler duração de {path}: {out}")
    return float(match.group(1))


async def main() -> None:
    video_root = Path(__file__).resolve().parent.parent
    audio_dir = video_root / "public" / "story_audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    out_manifest = video_root / "src" / "bridgeManifest.json"

    bridges_out = []
    for item in BRIDGE_NARRATIONS:
        filename = f"bridge_0{item['stageNumber']}_{item['speaker']}.mp3"
        out_path = audio_dir / filename
        comm = edge_tts.Communicate(
            item["spokenText"],
            item["voice"],
            rate=item["rate"],
            pitch=item["pitch"],
        )
        await comm.save(str(out_path))
        dur_sec = get_audio_duration_seconds(out_path)
        start_frame = round(LEAD_IN_SEC * FPS)
        audio_frames = math.ceil(dur_sec * FPS)
        # Garante no mínimo 7.0s (210 frames) por ponte para leitura confortável
        total_frames = max(210, math.ceil((LEAD_IN_SEC + dur_sec + TAIL_HOLD_SEC) * FPS))

        bridges_out.append(
            {
                "stageNumber": item["stageNumber"],
                "speaker": item["speaker"],
                "caption": item["displayText"],
                "audioFile": f"story_audio/{filename}",
                "audioStartFrame": start_frame,
                "audioDurationFrames": audio_frames,
                "durationInFrames": total_frames,
                "totalSec": round(total_frames / FPS, 2),
            }
        )
        print(
            f"OK {filename}: voz={dur_sec:.2f}s -> ponte={total_frames / FPS:.2f}s ({total_frames} frames)"
        )

    out_manifest.write_text(
        json.dumps({"fps": FPS, "bridges": bridges_out}, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    print(f"Manifesto salvo em {out_manifest}")


if __name__ == "__main__":
    asyncio.run(main())
