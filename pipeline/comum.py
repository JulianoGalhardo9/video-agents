"""Caminhos e utilitários compartilhados pelos scripts do pipeline."""
import csv
import difflib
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
MOTOR_TTS = "chatterbox"  # "chatterbox" (clona VOZ_REFERENCIA) ou "kokoro"
VOZ = "pm_santa"  # usada só com Kokoro
DURACAO_ALVO = (45, 90)  # s; usuário quer 45–60 s. Abaixo de 61 s o vídeo NÃO entra no TikTok Creator Rewards
VOZ_REFERENCIA = RAIZ / "tts" / "referencia_voz.wav"  # gravação do usuário (não vai para o GitHub)
VELOCIDADE_FALA = 1.3  # voz clonada acelerada 30% (escolha do usuário em 04/12/2026), sem mudar o tom
PALAVRAS_MAX = 220  # palavras FALADAS (números por extenso) → ~85 s com a aceleração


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


def visuais_validos() -> set[str]:
    catalogo = (REMOTION / "catalogo-templates.md").read_text(encoding="utf-8")
    return set(re.findall(r"^\| `([a-z_]+)` \|", catalogo, flags=re.M))


def musicas_disponiveis() -> list[dict]:
    if not (MUSICAS / "licencas.csv").exists():
        return []
    with open(MUSICAS / "licencas.csv", encoding="utf-8") as f:
        return [m for m in csv.DictReader(f) if (MUSICAS / m["arquivo"]).exists()]


# Pronúncia: o TTS lê siglas e "R$" errado (ex.: "CDI" vira "401"). Aplicado à fala antes do Kokoro.
PRONUNCIA = [
    (r"R\$\s?(\d{1,3}(?:\.\d{3})*(?:,\d+)?|\d+(?:,\d+)?)", lambda m: f"{por_extenso(m[1])} reais"),
    (r"(\d{1,3}(?:\.\d{3})*(?:,\d+)?|\d+(?:,\d+)?)\s?%", lambda m: f"{por_extenso(m[1])} por cento"),
    (r"\b\d{1,3}(?:\.\d{3})+(?:,\d+)?\b|\b\d+,\d+\b", lambda m: por_extenso(m[0])),
    (r"\bTR\b", "tê érre"),
    (r"\bIR\b", "imposto de renda"),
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


def por_extenso(numero: str) -> str:
    """'4,63' → 'quatro vírgula sessenta e três'; '10.000' → 'dez mil'."""
    from num2words import num2words

    inteiro, _, decimal = numero.replace(".", "").partition(",")
    texto = num2words(int(inteiro), lang="pt_BR").replace(",", "")
    if decimal:
        texto += " vírgula " + ("zero " if decimal.startswith("0") and len(decimal) > 1 else "") + \
            num2words(int(decimal), lang="pt_BR").replace(",", "")
    return texto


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


def _norm(t: str) -> str:
    return re.sub(r"[^\wà-úç]", "", unicodedata.normalize("NFC", t.lower()))


def alinhar_legendas(falas: list[str], ouvidas: list[dict]) -> list[dict]:
    """Legenda com o texto do roteiro e o tempo das palavras ouvidas pelo Whisper.

    Palavras que casam herdam o tempo; as demais são distribuídas entre os vizinhos casados.
    """
    roteiro = [p for f in falas for p in f.split()]
    a, b = [_norm(p) for p in roteiro], [_norm(p["texto"]) for p in ouvidas]
    tempos: list[tuple[int, int] | None] = [None] * len(roteiro)
    for bloco in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(bloco.size):
            o = ouvidas[bloco.b + k]
            tempos[bloco.a + k] = (o["inicio_ms"], o["fim_ms"])
    fim_total = ouvidas[-1]["fim_ms"] if ouvidas else 0
    i = 0
    while i < len(roteiro):
        if tempos[i] is None:
            j = i
            while j < len(roteiro) and tempos[j] is None:
                j += 1
            ini = tempos[i - 1][1] if i > 0 else 0
            fim = tempos[j][0] if j < len(roteiro) else fim_total
            passo = max(1, (fim - ini) // (j - i))
            for k in range(i, j):
                tempos[k] = (ini + (k - i) * passo, ini + (k - i + 1) * passo)
            i = j
        i += 1
    return [{"texto": p, "inicio_ms": t[0], "fim_ms": t[1]} for p, t in zip(roteiro, tempos)]
