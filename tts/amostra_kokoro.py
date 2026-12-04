"""Gera a mesma frase de teste nas vozes PT-BR do Kokoro e mede tempo e RAM."""
import resource
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro import KPipeline

FRASE = (
    "Você sabia que deixar dinheiro na poupança pode te fazer perder dinheiro? "
    "Em 2026, a inflação de 4,5% ao ano come parte do rendimento. "
    "Neste vídeo, eu te mostro três alternativas simples, como o CDB e o Tesouro Selic."
)
VOZES = ["pf_dora", "pm_alex", "pm_santa"]
SAIDA = Path(sys.argv[1] if len(sys.argv) > 1 else "amostras")
SAIDA.mkdir(parents=True, exist_ok=True)

pipeline = KPipeline(lang_code="p", repo_id="hexgrad/Kokoro-82M")
for voz in VOZES:
    inicio = time.perf_counter()
    audio = np.concatenate([a for _, _, a in pipeline(FRASE, voice=voz, speed=1.0)])
    gasto = time.perf_counter() - inicio
    sf.write(SAIDA / f"kokoro_{voz}.wav", audio, 24000)
    print(f"{voz}: {len(audio) / 24000:.1f}s de áudio em {gasto:.1f}s")

ram_mb = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024 / 1024
print(f"RAM máxima: {ram_mb:.0f} MB")
