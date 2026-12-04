"""Escolhe a próxima ideia do backlog, cria a pasta do vídeo e imprime o resumo de repetição.

Uso: python pipeline/novo_video.py <conta> [id_ideia]
Saída (stdout, JSON): {"pasta", "ideia", "repeticao"}
"""
import json
import re
import sys
from datetime import date

from comum import RAIZ, historico, pasta_conta, slug

PRIORIDADE = {"alta": 0, "media": 1, "média": 1, "baixa": 2}
LINHA = re.compile(r"^- \[ \] (?P<id>[^|]+?) \| (?P<prioridade>[^|]+?) \| (?P<resto>.+)$")


def ideias_pendentes(conta: str) -> list[dict]:
    ideias = []
    for linha in (pasta_conta(conta) / "backlog.md").read_text(encoding="utf-8").splitlines():
        m = LINHA.match(linha.strip())
        if m:
            campos = [c.strip() for c in m["resto"].split("|")]
            ideias.append({"id": m["id"].strip(), "prioridade": m["prioridade"].strip().lower(),
                           "titulo": campos[0], "detalhes": campos[1:]})
    return ideias


def main() -> None:
    conta = sys.argv[1]
    escolhido = sys.argv[2] if len(sys.argv) > 2 else None
    ideias = ideias_pendentes(conta)
    if escolhido:
        ideias = [i for i in ideias if i["id"] == escolhido]
    if not ideias:
        raise SystemExit("Nenhuma ideia pendente no backlog. Rode /ideias " + conta)
    ideia = min(ideias, key=lambda i: PRIORIDADE.get(i["prioridade"], 3))

    videos = pasta_conta(conta) / "videos"
    numero = len([p for p in videos.glob("*") if p.is_dir()]) + 1
    pasta = videos / f"{date.today():%Y-%m-%d}_{numero:03d}_{slug(ideia['titulo'].split('—')[0])}"
    pasta.mkdir(parents=True, exist_ok=False)

    repeticao = [
        {k: h.get(k) for k in ("tema", "gancho_tipo", "templates", "musica")} for h in historico(conta, 5)
    ]
    print(json.dumps({"pasta": str(pasta.relative_to(RAIZ)), "ideia": ideia, "repeticao": repeticao},
                     ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
