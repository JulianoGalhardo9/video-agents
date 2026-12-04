"""Caminhos e utilitários compartilhados pelos scripts do pipeline."""
import csv
import json
import re
import unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
REMOTION = RAIZ / "remotion"
MODELO_WHISPER = RAIZ / "tts" / "modelos" / "ggml-small.bin"
MUSICAS = RAIZ / "assets" / "musica"
EXPERIMENTOS = RAIZ / "experimentos" / "experimentos.csv"
FPS = 30
VOZ = "pm_santa"
DURACAO_ALVO = (61, 90)  # segundos (TikTok Creator Rewards exige > 1 min)


def pasta_conta(conta: str) -> Path:
    p = RAIZ / "contas" / conta
    if not p.is_dir():
        raise SystemExit(f"Conta '{conta}' não existe em contas/")
    return p


def slug(texto: str, limite: int = 40) -> str:
    t = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")[:limite].rstrip("-")


def ler_json(caminho: Path):
    return json.loads(caminho.read_text(encoding="utf-8"))


def salvar_json(caminho: Path, dados) -> None:
    caminho.write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")


def historico(conta: str, ultimos: int | None = None) -> list[dict]:
    arq = pasta_conta(conta) / "historico.jsonl"
    if not arq.exists():
        return []
    linhas = [json.loads(l) for l in arq.read_text(encoding="utf-8").splitlines() if l.strip()]
    return linhas[-ultimos:] if ultimos else linhas


def templates_validos() -> set[str]:
    catalogo = (REMOTION / "catalogo-templates.md").read_text(encoding="utf-8")
    return set(re.findall(r"^\| `([a-z_]+)` \|", catalogo, flags=re.M))


def musicas_disponiveis() -> list[dict]:
    if not (MUSICAS / "licencas.csv").exists():
        return []
    with open(MUSICAS / "licencas.csv", encoding="utf-8") as f:
        return [m for m in csv.DictReader(f) if (MUSICAS / m["arquivo"]).exists()]


# Pronúncia: o TTS lê siglas e "R$" errado (ex.: "CDI" vira "401"). Aplicado à fala antes do Kokoro.
PRONUNCIA = [
    (r"R\$\s?([\d.]+(?:,\d+)?)", r"\1 reais"),
    (r"\bCDI\b", "cê dê i"),
    (r"\bCDB\b", "cê dê bê"),
    (r"\bLCI\b", "éle cê i"),
    (r"\bLCA\b", "éle cê á"),
    (r"\bFGTS\b", "éfe gê tê ésse"),
    (r"\bINSS\b", "i éne ésse ésse"),
    (r"\bIPVA\b", "i pê vê á"),
    (r"\bIPCA\b", "i pê cê á"),
    (r"\bIPTU\b", "i pê tê u"),
]

# Legenda: o Whisper transcreve algumas siglas faladas de forma errada.
LEGENDA_DUPLAS = {("cd", "aí"): "CDI", ("cd", "i"): "CDI", ("cd", "iagudo"): "CDI"}
LEGENDA_PALAVRAS = {"celic": "Selic", "ípica": "IPCA", "ipca": "IPCA"}


def preparar_fala(texto: str) -> str:
    for padrao, troca in PRONUNCIA:
        texto = re.sub(padrao, troca, texto)
    return texto


def corrigir_legendas(palavras: list[dict]) -> list[dict]:
    saida, i = [], 0
    while i < len(palavras):
        p = dict(palavras[i])
        limpa = lambda t: re.sub(r"[^\wà-ú]", "", t.lower())
        if i + 1 < len(palavras) and (limpa(p["texto"]), limpa(palavras[i + 1]["texto"])) in LEGENDA_DUPLAS:
            pont = re.sub(r"[\wà-úÀ-Ú]", "", palavras[i + 1]["texto"])
            p["texto"] = LEGENDA_DUPLAS[(limpa(p["texto"]), limpa(palavras[i + 1]["texto"]))] + pont
            p["fim_ms"] = palavras[i + 1]["fim_ms"]
            i += 1
        elif limpa(p["texto"]) in LEGENDA_PALAVRAS:
            p["texto"] = LEGENDA_PALAVRAS[limpa(p["texto"])] + re.sub(r"[\wà-úÀ-Ú]", "", p["texto"])
        saida.append(p)
        i += 1
    return saida
