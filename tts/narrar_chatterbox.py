"""Narra cada batida com Chatterbox Multilingual (PT).

Roda no venv próprio (tts/.venv-chatterbox). Chamado por pipeline/produzir.py.
Uso: python tts/narrar_chatterbox.py <falas.json> <pasta_saida> [referencia.wav]
Com referência, clona timbre e sotaque da gravação (ex.: a voz do usuário).
Saída: <pasta_saida>/000.wav, 001.wav, ... (uma por fala)
"""
import json
import sys
import time
from pathlib import Path

import torch
import torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

falas = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
saida = Path(sys.argv[2])
saida.mkdir(parents=True, exist_ok=True)
referencia = sys.argv[3] if len(sys.argv) > 3 else None

device = "mps" if torch.backends.mps.is_available() else "cpu"
modelo = ChatterboxMultilingualTTS.from_pretrained(device=device)
inicio = time.perf_counter()
for i, fala in enumerate(falas):
    wav = modelo.generate(fala, language_id="pt", audio_prompt_path=referencia)
    ta.save(str(saida / f"{i:03d}.wav"), wav, modelo.sr)
    print(f"{i + 1}/{len(falas)} ({time.perf_counter() - inicio:.0f}s)", flush=True)
