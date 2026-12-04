"""Gera amostras PT-BR com Chatterbox Multilingual (voz padrão e clonando a pm_santa do Kokoro)."""
import sys
import time
from pathlib import Path

import torch
import torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

FRASES = [
    "A poupança ganha da inflação. E mesmo assim, você pode estar perdendo dinheiro.",
    "Com dez mil reais, a poupança rende uns seiscentos reais em um ano. O cê dê bê, mais de mil.",
]
saida = Path(sys.argv[1] if len(sys.argv) > 1 else "amostras")
referencia = saida / "kokoro_pm_santa.wav"
device = "mps" if torch.backends.mps.is_available() else "cpu"
inicio = time.perf_counter()
modelo = ChatterboxMultilingualTTS.from_pretrained(device=device)
print(f"modelo carregado em {time.perf_counter() - inicio:.0f}s ({device})")

for nome, prompt in [("padrao", None), ("clone_santa", str(referencia))]:
    for i, frase in enumerate(FRASES):
        t = time.perf_counter()
        wav = modelo.generate(frase, language_id="pt", audio_prompt_path=prompt)
        ta.save(str(saida / f"chatterbox_{nome}_{i}.wav"), wav, modelo.sr)
        print(f"{nome}_{i}: {wav.shape[-1] / modelo.sr:.1f}s de áudio em {time.perf_counter() - t:.1f}s")
