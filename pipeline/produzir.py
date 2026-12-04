"""Gera narração, legendas, render e checagem técnica a partir do roteiro.json.

Uso: python pipeline/produzir.py <pasta do vídeo> [--reusar-narracao] [--ate-narracao]
  --ate-narracao: para depois de narração + legendas + props.json (modo sob medida: o Diretor de Arte escreve cenas.tsx).
  --reusar-narracao: pula o TTS e usa narracao_bruta.wav + tempos_brutos.json.
Gera na pasta: narracao.wav, mix.wav, legendas.json, props.json, final.mp4, producao.json, qa.json
"""
import json
import os
import random
import shutil
import subprocess
import sys
import time

import numpy as np
import soundfile as sf

from comum import (VELOCIDADE_FALA, VOZ_REFERENCIA, DURACAO_ALVO, FPS, MODELO_WHISPER, MOTOR_TTS, PALAVRAS_MAX, RAIZ, alinhar_legendas, REMOTION, VOZ, corrigir_legendas, historico, ler_json,
                   musicas_disponiveis, preparar_fala, salvar_json, visuais_validos)

TAXA = 24000
PAUSA_ENTRE_BATIDAS = 0.12  # s
CAUDA_FINAL = 0.8  # s


def rodar(cmd: list[str], **kw) -> str:
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode != 0:
        raise SystemExit(f"Falhou: {' '.join(cmd[:3])}...\n{r.stderr[-2000:]}")
    return r.stdout + r.stderr


def aparar(audio: np.ndarray, limiar: float = 0.01, margem: int = 1200) -> np.ndarray:
    """Remove silêncio no começo e no fim da fala (o Chatterbox costuma deixar sobra)."""
    sons = np.flatnonzero(np.abs(audio) > limiar)
    return audio if not len(sons) else audio[max(0, sons[0] - margem):sons[-1] + margem]


def falas_kokoro(falas: list[str], pasta) -> list[np.ndarray]:
    from kokoro import KPipeline

    tts = KPipeline(lang_code="p", repo_id="hexgrad/Kokoro-82M")
    return [np.concatenate([a for _, _, a in tts(f, voice=VOZ, speed=1.0)]) for f in falas]


def falas_chatterbox(falas: list[str], pasta) -> list[np.ndarray]:
    tmp = pasta / "_falas"
    tmp.mkdir(exist_ok=True)
    (tmp / "falas.json").write_text(json.dumps(falas, ensure_ascii=False), encoding="utf-8")
    proc = subprocess.Popen([str(RAIZ / "tts/.venv-chatterbox/bin/python"), str(RAIZ / "tts/narrar_chatterbox.py"),
                             str(tmp / "falas.json"), str(tmp), *([str(VOZ_REFERENCIA)] if VOZ_REFERENCIA.exists() else [])], stdout=subprocess.PIPE, stderr=open(tmp / "erro.log", "w"), text=True,
                            env={**os.environ, "PYTORCH_ENABLE_MPS_FALLBACK": "1"})
    for linha in proc.stdout:
        print(f"narração {linha.strip()}", file=sys.stderr, flush=True)
    if proc.wait() != 0:
        raise SystemExit(f"Chatterbox falhou:\n{(tmp / 'erro.log').read_text()[-2000:]}")
    audios = []
    for i in range(len(falas)):
        a, taxa = sf.read(tmp / f"{i:03d}.wav", dtype="float32")
        assert taxa == TAXA, f"taxa inesperada {taxa}"
        audios.append(a)
    shutil.rmtree(tmp)
    return audios


def narrar(batidas: list[dict], pasta) -> list[tuple[float, float]]:
    falas = [preparar_fala(b["fala"]) for b in batidas]
    gerar = falas_chatterbox if MOTOR_TTS == "chatterbox" else falas_kokoro
    partes, tempos, cursor = [], [], 0.0
    silencio = np.zeros(int(PAUSA_ENTRE_BATIDAS * TAXA), dtype=np.float32)
    for audio in gerar(falas, pasta):
        audio = aparar(audio)
        dur = len(audio) / TAXA + PAUSA_ENTRE_BATIDAS
        tempos.append((cursor, dur))
        partes += [audio, silencio]
        cursor += dur
    sf.write(pasta / "narracao_bruta.wav", np.concatenate(partes), TAXA)
    salvar_json(pasta / "tempos_brutos.json", tempos)
    return tempos


def acelerar(pasta, tempos: list[tuple[float, float]]) -> list[tuple[float, float]]:
    """Aplica VELOCIDADE_FALA à narração (sem mudar o tom) e ajusta os tempos das batidas."""
    rodar(["ffmpeg", "-y", "-i", str(pasta / "narracao_bruta.wav"), "-af", f"atempo={VELOCIDADE_FALA}",
           "-ar", str(TAXA), str(pasta / "narracao.wav")])
    return [(ini / VELOCIDADE_FALA, dur / VELOCIDADE_FALA) for ini, dur in tempos]


def escolher_musica(conta: str) -> dict | None:
    usadas = [h.get("musica") for h in historico(conta, 2)]
    opcoes = [m for m in musicas_disponiveis() if m["arquivo"] not in usadas] or musicas_disponiveis()
    return random.choice(opcoes) if opcoes else None


def mixar(pasta, musica: dict | None) -> None:
    """Voz + música (se houver), em estéreo. O volume final é ajustado depois do render."""
    voz = ["-i", str(pasta / "narracao.wav")]
    if musica:
        filtro = ("[0:a]aresample=48000,volume=1.0[v];"
                  "[1:a]aresample=48000,volume=0.10,afade=t=in:d=1[m];"
                  "[v][m]amix=inputs=2:duration=first:normalize=0[out]")
        cmd = ["ffmpeg", "-y", *voz, "-stream_loop", "-1", "-i", str(RAIZ / "assets/musica" / musica["arquivo"]),
               "-filter_complex", filtro, "-map", "[out]"]
    else:
        cmd = ["ffmpeg", "-y", *voz, "-af", "aresample=48000"]
    rodar(cmd + ["-ac", "2", "-ar", "48000", str(pasta / "mix.wav")])


def normalizar_final(pasta) -> None:
    """Loudnorm em 2 passadas no vídeo renderizado: -14 LUFS, pico -1,5 dBTP. Vídeo copiado sem recodificar."""
    saida = rodar(["ffmpeg", "-i", str(pasta / "render.mp4"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                   "-f", "null", "-"])
    m = json.loads(saida[saida.rfind("{"):saida.rfind("}") + 1])
    filtro = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
              f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    rodar(["ffmpeg", "-y", "-i", str(pasta / "render.mp4"), "-af", filtro, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
           "-ar", "48000", str(pasta / "final.mp4")])
    (pasta / "render.mp4").unlink()


def transcrever(pasta) -> list[dict]:
    wav16 = pasta / "narracao16k.wav"
    rodar(["ffmpeg", "-y", "-i", str(pasta / "narracao.wav"), "-ar", "16000", "-ac", "1", str(wav16)])
    base = pasta / "whisper"
    rodar(["whisper-cli", "-m", str(MODELO_WHISPER), "-l", "pt", "-f", str(wav16),
           "-ml", "1", "-sow", "-oj", "-of", str(base)])
    dados = json.loads((pasta / "whisper.json").read_text(encoding="utf-8"))
    palavras = []
    for seg in dados["transcription"]:
        texto = seg["text"].strip()
        if texto and any(c.isalnum() for c in texto):
            palavras.append({"texto": texto, "inicio_ms": seg["offsets"]["from"], "fim_ms": seg["offsets"]["to"]})
    wav16.unlink()
    (pasta / "whisper.json").unlink()
    return corrigir_legendas(palavras)


def medir_audio(arquivo) -> dict:
    saida = rodar(["ffmpeg", "-i", str(arquivo), "-af", "loudnorm=print_format=json", "-f", "null", "-"])
    bloco = saida[saida.rfind("{"):saida.rfind("}") + 1]
    d = json.loads(bloco)
    return {"lufs": float(d["input_i"]), "true_peak": float(d["input_tp"])}


def checar(pasta, palavras, musica) -> list[dict]:
    final = pasta / "final.mp4"
    info = json.loads(rodar(["ffprobe", "-v", "quiet", "-print_format", "json", "-show_streams", "-show_format", str(final)]))
    video = next(s for s in info["streams"] if s["codec_type"] == "video")
    tem_audio = any(s["codec_type"] == "audio" for s in info["streams"])
    duracao = float(info["format"]["duration"])
    audio = medir_audio(final)
    return [
        {"item": "resolucao", "valor": f"{video['width']}x{video['height']}", "ok": (video["width"], video["height"]) == (1080, 1920)},
        {"item": "duracao_s", "valor": round(duracao, 1), "ok": DURACAO_ALVO[0] <= duracao <= DURACAO_ALVO[1],
         "nota": f"alvo {DURACAO_ALVO[0]}–{DURACAO_ALVO[1]} s (TikTok)"},
        {"item": "audio_presente", "valor": tem_audio, "ok": tem_audio},
        {"item": "loudness_lufs", "valor": audio["lufs"], "ok": -16 <= audio["lufs"] <= -12, "nota": "alvo -14"},
        {"item": "true_peak_db", "valor": audio["true_peak"], "ok": audio["true_peak"] <= -1.0},
        {"item": "legendas_palavras", "valor": len(palavras), "ok": len(palavras) > 20},
        {"item": "legenda_area_segura", "valor": "y 1400–1520, margens 80/150 px", "ok": True, "nota": "fixo no template"},
        {"item": "musica", "valor": musica["arquivo"] if musica else None, "ok": True,
         "nota": None if musica else "sem música: adicione faixas em assets/musica + licencas.csv"},
        {"item": "marca_dagua", "valor": "nenhuma (render próprio)", "ok": True},
    ]


def main() -> None:
    pasta = (RAIZ / sys.argv[1]).resolve()
    conta = pasta.parent.parent.name
    roteiro = ler_json(pasta / "roteiro.json")
    batidas = roteiro["batidas"]
    invalidos = {b["visual"]["tipo"] for b in batidas if b.get("visual")} - visuais_validos()
    if invalidos:
        raise SystemExit(f"Visuais fora do catálogo: {invalidos}")

    faladas = sum(len(preparar_fala(b["fala"]).split()) for b in batidas)
    if faladas > PALAVRAS_MAX and "--reusar-narracao" not in sys.argv:
        raise SystemExit(f"Roteiro com {faladas} palavras faladas (números por extenso; máx. {PALAVRAS_MAX}, ~85 s). Encurte.")

    t0 = time.perf_counter()
    reusar = "--reusar-narracao" in sys.argv and (pasta / "tempos_brutos.json").exists()
    tempos = [tuple(t) for t in ler_json(pasta / "tempos_brutos.json")] if reusar else narrar(batidas, pasta)
    tempos = acelerar(pasta, tempos)
    musica = escolher_musica(conta)
    mixar(pasta, musica)
    palavras = alinhar_legendas([b["fala"] for b in batidas], transcrever(pasta))
    salvar_json(pasta / "legendas.json", palavras)

    total = sum(d for _, d in tempos) + CAUDA_FINAL
    props_batidas = []
    for i, (batida, (ini, dur)) in enumerate(zip(batidas, tempos)):
        extra = CAUDA_FINAL if i == len(batidas) - 1 else 0
        props_batidas.append({**{k: batida[k] for k in ("fala", "cena", "etiqueta", "titulo", "visual", "mascote") if batida.get(k)},
                              "inicio": round(ini * FPS), "duracao": max(1, round((dur + extra) * FPS))})
    audio_publico = REMOTION / "public" / "audio" / f"{pasta.name}.wav"
    audio_publico.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy(pasta / "mix.wav", audio_publico)
    props = {"batidas": props_batidas, "legendas": palavras, "audio": f"audio/{pasta.name}.wav",
             "duracao_frames": round(total * FPS), "modo": roteiro.get("modo", "templates")}
    salvar_json(pasta / "props.json", props)
    if "--ate-narracao" in sys.argv:
        print(json.dumps({"props": str((pasta / "props.json").relative_to(RAIZ)), "duracao_s": round(total, 1)}))
        return
    if props["modo"] == "sob_medida":
        shutil.copy(pasta / "cenas.tsx", REMOTION / "src/sobmedida/Atual.tsx")

    try:
        rodar(["npx", "remotion", "render", "src/index.ts", "Video", str(pasta / "render.mp4"),
               f"--props={pasta / 'props.json'}", "--audio-codec=aac"], cwd=REMOTION)
    finally:
        audio_publico.unlink(missing_ok=True)
    normalizar_final(pasta)

    qa = checar(pasta, palavras, musica)
    salvar_json(pasta / "qa.json", qa)
    salvar_json(pasta / "producao.json", {
        "musica": musica["arquivo"] if musica else None,
        "templates": [b["visual"]["tipo"] for b in batidas if b.get("visual")],
        "duracao_s": next(q["valor"] for q in qa if q["item"] == "duracao_s"),
        "tempo_producao_s": round(time.perf_counter() - t0),
    })
    falhas = [q["item"] for q in qa if not q["ok"]]
    print(json.dumps({"final": str((pasta / "final.mp4").relative_to(RAIZ)), "falhas_qa": falhas}, ensure_ascii=False))


if __name__ == "__main__":
    main()
