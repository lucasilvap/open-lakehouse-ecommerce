"""Gera efeito sonoro suave (swoosh + chime cristalino) para as transições Túnel de Dados."""

from __future__ import annotations

import math
import struct
import wave
from pathlib import Path


def generate_portal_sfx(out_path: Path, duration_sec: float = 2.6, sample_rate: int = 44100) -> None:
    total_samples = int(duration_sec * sample_rate)
    samples = bytearray()
    phase = 0.0

    for i in range(total_samples):
        t = i / sample_rate

        # Rising soft harmonic whoosh (0.0s -> 1.1s)
        whoosh = 0.0
        if t < 1.25:
            progress = t / 1.25
            freq = 180.0 + (540.0 - 180.0) * (progress**1.6)
            phase += 2.0 * math.pi * freq / sample_rate
            env = math.sin(math.pi * progress) ** 1.4
            whoosh = (math.sin(phase) + 0.3 * math.sin(phase * 2.0)) * 0.28 * env

        # Bright gentle data arrival chime (starts at 1.05s, triad C6-E6-G6)
        chime = 0.0
        for idx, note_freq in enumerate([523.25, 659.25, 783.99]):
            onset = 0.95 + idx * 0.11
            if t >= onset:
                dt = t - onset
                c_env = math.exp(-dt * 4.2) * min(1.0, dt / 0.015)
                chime += math.sin(2.0 * math.pi * note_freq * dt) * 0.20 * c_env

        val = max(-0.95, min(0.95, whoosh + chime))
        samples.extend(struct.pack("<h", int(val * 32767)))

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(bytes(samples))


if __name__ == "__main__":
    out = Path(__file__).resolve().parent.parent / "public" / "story_audio" / "sfx_portal.wav"
    generate_portal_sfx(out)
    print(f"OK {out}")
