"""Gera dublagem criativa e didática em PT-BR (ThalitaMultilingual + Antonio) explicando os termos técnicos."""

from __future__ import annotations

import asyncio
import json
import math
import re
import struct
import subprocess
import wave
from pathlib import Path

import edge_tts

VOICES = {
    "narrador": {
        "voice": "pt-BR-AntonioNeural",
        "rate": "+0%",
        "pitch": "-2Hz",
        "name": "Lucas (Engenheiro)",
    },
    "bia": {
        "voice": "pt-BR-ThalitaMultilingualNeural",
        "rate": "+2%",
        "pitch": "+0Hz",
        "name": "Bia (Guia de Dados)",
    },
}

FPS = 30
GAP_BETWEEN_LINES_SEC = 0.22
SCENE_TAIL_PADDING_SEC = 0.70

STORY_SCENES = [
    {
        "id": "chapter_1_order",
        "chapter": "Capítulo 1",
        "title": "Nasce um Pedido e Acordam os Contêineres",
        "lines": [
            {
                "speaker": "narrador",
                "text": "Imagina só: um cliente clica em comprar na loja e nasce um pedido novinho!",
                "spokenText": "Imagina só: um cliente clica em comprar na loja, e nasce um pedido novinho!",
            },
            {
                "speaker": "bia",
                "text": "Oi, eu sou a Bia! Com um único comando make up no Docker, acordamos seis contêineres.",
                "spokenText": "Oi, eu sou a Bia! Com um único comando mêique âp no Dóquer, acordamos seis contêineres.",
            },
            {
                "speaker": "narrador",
                "text": "Pensa nos contêineres como malinhas mágicas: cada ferramenta já vem instalada dentro da sua, sem brigar uma com a outra!",
                "spokenText": "Pensa nos contêineres como malinhas mágicas: cada ferramenta já vem instalada dentro da sua, sem brigar uma com a outra!",
            },
        ],
    },
    {
        "id": "chapter_2_bronze",
        "chapter": "Capítulo 2",
        "title": "dlt, CDC, Snapshot e a Máquina do Time Travel",
        "lines": [
            {
                "speaker": "narrador",
                "text": "Primeiro entra o dlt, um entregador super organizado em Python. Ele busca os pedidos e o dólar e embala tudo em Parquet, caixinhas compactas lá no cofre do RustFS.",
                "spokenText": "Primeiro entra o dê éle tê, um entregador super organizado em Páiton. Ele busca os pedidos e o dólar e embala tudo em Parquê, caixinhas compactas lá no cofre do Râst Éfe Ésse.",
            },
            {
                "speaker": "bia",
                "text": "E quando o pedido muda de status? Aí entra o CDC, que captura só o que mudou! Em vez de copiar a loja inteira, ele manda só o bilhetinho da mudança.",
                "spokenText": "E quando o pedido muda de istátus? Aí entra o cê dê cê, que captura só o que mudou! Em vez de copiar a loja inteira, ele manda só o bilhetinho da mudança.",
            },
            {
                "speaker": "narrador",
                "text": "E no Apache Iceberg, cada lote vira um snapshot: uma foto Polaroid carimbada com data e hora! Juntando essas fotos, temos o Time Travel, uma máquina do tempo para revisitar o passado sem apagar nada.",
                "spokenText": "E no Apáche Áiceberg, cada lote vira um isnép chót: uma foto Polaróide carimbada com data e hora! Juntando essas fotos, temos o Táime Trével, uma máquina do tempo pra revisitar o passado sem apagar nada.",
            },
        ],
    },
    {
        "id": "chapter_3_dbt_duck",
        "chapter": "Capítulo 3",
        "title": "Chef DuckDB, Contratos e a Estrela Gold",
        "lines": [
            {
                "speaker": "narrador",
                "text": "Na cozinha, o pato veloz DuckDB e o livro de receitas SQL do dbt Core limpam duplicidades e convertem todas as moedas.",
                "spokenText": "Na cozinha, o pato veloz Dáqui Dê Bê e o livro de receitas ésse quê éle do dê bê tê Cór limpam duplicidades e convertem todas as moedas.",
            },
            {
                "speaker": "bia",
                "text": "E quem é esse segurança na porta? São os Data Contracts! Se uma coluna mudar de tipo ou sumir, o porteiro barra na hora junto com quarenta e seis testes.",
                "spokenText": "E quem é esse segurança na porta? São os Dêita Côntracts! Se uma coluna mudar de tipo ou sumir, o porteiro barra na hora junto com quarenta e seis testes.",
            },
            {
                "speaker": "narrador",
                "text": "Aprovado tudo, os dados viram um Star Schema na camada Gold: uma estrela central de pedidos cercada por clientes e produtos, pronta para voar nas consultas!",
                "spokenText": "Aprovado tudo, os dados viram um Istár Isquíma na camada Gôuld: uma estrela central de pedidos cercada por clientes e produtos, pronta pra voar nas consultas!",
            },
        ],
    },
    {
        "id": "chapter_4_dagster",
        "chapter": "Capítulo 4",
        "title": "Maestro Dagster, Lineage e os Guardiões",
        "lines": [
            {
                "speaker": "narrador",
                "text": "O maestro Dagster rege a orquestra inteira e desenha o lineage: a árvore genealógica que mostra exatamente de onde cada dado veio.",
                "spokenText": "O maestro Déguister rege a orquestra inteira e desenha o líniedje: a árvore genealógica que mostra exatamente de onde cada dado veio.",
            },
            {
                "speaker": "bia",
                "text": "E os três drones guardiões fazem a ronda! O de volume vigia quedas, o SLA de freshness confere se o dado está fresquinho no prazo, e o de paridade garante que todos os bancos batam centavo por centavo!",
                "spokenText": "E os três drones guardiões fazem a ronda! O de volume vigia quedas, o ésse éle á de fréchness confere se o dado tá fresquinho no prazo, e o de paridade garante que todos os bancos batam centavo por centavo!",
            },
        ],
    },
    {
        "id": "chapter_5_metabase",
        "chapter": "Capítulo 5",
        "title": "O Palco Interativo do Metabase",
        "lines": [
            {
                "speaker": "narrador",
                "text": "Para o painel nunca travar enquanto a fábrica trabalha, a cópia validada desce para o PostgreSQL, que alimenta o Metabase com folga.",
                "spokenText": "Pra o painel nunca travar enquanto a fábrica trabalha, a cópia validada desce pro Póst-gres, que alimenta o Méta-bêise com folga.",
            },
            {
                "speaker": "bia",
                "text": "Um clique no filtro VIP ou no período e tudo muda ao vivo: receita, ticket médio e até o LTV, que mostra quanto cada cliente gera ao longo do tempo!",
                "spokenText": "Um clique no filtro Vípi ou no período e tudo muda ao vivo: receita, tíquet médio e até o éle tê vê, que mostra quanto cada cliente gera ao longo do tempo!",
            },
        ],
    },
    {
        "id": "chapter_6_howto",
        "chapter": "Capítulo 6",
        "title": "Três Comandos Mágicos e Robô de CI",
        "lines": [
            {
                "speaker": "narrador",
                "text": "Quer testar na sua máquina? São só três comandos: make up sobe tudo, make materialize roda um novo lote e make time-travel abre a máquina do tempo.",
                "spokenText": "Quer testar na sua máquina? São só três comandos: mêique âp sobe tudo, mêique materialáize roda um novo lote, e mêique táime trével abre a máquina do tempo.",
            },
            {
                "speaker": "bia",
                "text": "E o GitHub Actions faz o CI, nosso robô inspetor na nuvem que testa cada mudança antes de ir para o ar. Seu Open Lakehouse open source está pronto para brilhar!",
                "spokenText": "E o Guit Râbi Éctchons faz o cê i, nosso robô inspetor na nuvem que testa cada mudança antes de ir pro ar. Seu Ôupen Lêique Ráuse ôupen sórce tá pronto pra brilhar!",
            },
        ],
    },
]


def get_audio_duration_seconds(path: Path) -> float:
    out = subprocess.check_output(["afinfo", str(path)], text=True)
    match = re.search(r"estimated duration:\s*([0-9.]+)\s*sec", out)
    if not match:
        raise RuntimeError(f"Não foi possível ler a duração de {path}: {out}")
    return float(match.group(1))


def generate_soft_cartoon_bed(out_path: Path, duration_sec: float = 16.0, sample_rate: int = 44100) -> None:
    """Gera loop musical suave de 16s estilo marimba/lo-fi sem dependências externas."""
    chords = [
        [261.63, 329.63, 392.00, 493.88],
        [220.00, 261.63, 329.63, 392.00],
        [174.61, 220.00, 261.63, 329.63],
        [196.00, 246.94, 293.66, 329.63],
    ]
    total_samples = int(duration_sec * sample_rate)
    samples = bytearray()

    for i in range(total_samples):
        t = i / sample_rate
        chord_idx = int(t // 4.0) % len(chords)
        chord_t = t % 4.0
        chord = chords[chord_idx]

        pad_env = min(1.0, chord_t / 0.35) * min(1.0, (4.0 - chord_t) / 0.35)
        pad = sum(math.sin(2.0 * math.pi * freq * t) for freq in chord) * 0.16 * pad_env

        step_idx = int(t / 0.5)
        step_t = t % 0.5
        pluck_freq = chord[step_idx % len(chord)] * 2.0
        pluck_env = math.exp(-step_t * 7.5)
        pluck = (
            math.sin(2.0 * math.pi * pluck_freq * t)
            + 0.25 * math.sin(4.0 * math.pi * pluck_freq * t)
        ) * 0.18 * pluck_env

        loop_env = min(1.0, t / 0.15) * min(1.0, (duration_sec - t) / 0.15)
        val = max(-0.95, min(0.95, (pad + pluck) * loop_env))
        samples.extend(struct.pack("<h", int(val * 32767)))

    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(bytes(samples))


async def main() -> None:
    video_root = Path(__file__).resolve().parent.parent
    audio_dir = video_root / "public" / "story_audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    manifest_path = video_root / "src" / "storyManifest.json"

    generate_soft_cartoon_bed(audio_dir / "bg_music.wav")
    print("OK bg_music.wav")

    scenes_out = []
    for s_idx, scene in enumerate(STORY_SCENES, start=1):
        lines_out = []
        cursor_sec = 0.25

        for l_idx, line in enumerate(scene["lines"], start=1):
            speaker = line["speaker"]
            voice_cfg = VOICES[speaker]
            filename = f"s{s_idx:02d}_l{l_idx:02d}_{speaker}.mp3"
            out_path = audio_dir / filename

            comm = edge_tts.Communicate(
                line["spokenText"],
                voice_cfg["voice"],
                rate=voice_cfg["rate"],
                pitch=voice_cfg["pitch"],
            )
            await comm.save(str(out_path))

            dur_sec = get_audio_duration_seconds(out_path)
            start_frame = round(cursor_sec * FPS)
            dur_frames = math.ceil(dur_sec * FPS)

            lines_out.append(
                {
                    "speaker": speaker,
                    "speakerName": voice_cfg["name"],
                    "text": line["text"],
                    "audioFile": f"story_audio/{filename}",
                    "startFrame": start_frame,
                    "durationFrames": dur_frames,
                    "durationSec": round(dur_sec, 3),
                }
            )
            cursor_sec += dur_sec + GAP_BETWEEN_LINES_SEC
            print(f"OK {filename}: {dur_sec:.2f}s (start={start_frame}, dur={dur_frames})")

        scene_total_frames = math.ceil((cursor_sec + SCENE_TAIL_PADDING_SEC) * FPS)
        scenes_out.append(
            {
                "id": scene["id"],
                "chapter": scene["chapter"],
                "title": scene["title"],
                "durationInFrames": scene_total_frames,
                "lines": lines_out,
            }
        )

    manifest = {
        "fps": FPS,
        "transitionFrames": 18,
        "bgMusicFile": "story_audio/bg_music.wav",
        "scenes": scenes_out,
    }
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    gross_sec = sum(s["durationInFrames"] for s in scenes_out) / FPS
    print(f"\nStory manifest salvo em {manifest_path} (duração bruta: {gross_sec:.1f}s)")


if __name__ == "__main__":
    asyncio.run(main())
