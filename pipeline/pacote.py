"""Monta a pasta publicar/, marca a ideia como feita e registra histórico e experimentos.

Uso: python pipeline/pacote.py <pasta do vídeo>
"""
import csv
import json
import sys
from datetime import date

from comum import EXPERIMENTOS, RAIZ, ler_json

AVISO_INVEST = "Conteúdo educativo, não é recomendação de investimento."


def hashtags(lista: list[str]) -> str:
    return " ".join(h if h.startswith("#") else f"#{h}" for h in lista)


def textos(roteiro: dict) -> dict[str, str]:
    pub = roteiro["publicacao"]
    publi = roteiro.get("afiliado", False)
    chaves = ", ".join(pub.get("palavras_chave", []))
    linha_publi = "#publi — link de afiliado na bio.\n" if publi else ""
    tiktok = (f"{linha_publi}{pub['tiktok']['legenda']}\n\n{hashtags(pub['tiktok']['hashtags'])}\n\n"
              f"---\nAo postar:\n"
              f"- Conta PESSOAL (Creator Rewards).\n"
              f"- Rótulo de IA: não obrigatório (animação). Ative se houver cena realista.\n"
              + ("- Vídeo de afiliado: NÃO adicionar som em alta; ativar 'Conteúdo de marca'.\n" if publi else
                 f"- Som em alta sugerido: {pub.get('som_sugerido') or '—'}\n")
              + f"- Palavras-chave: {chaves}\n")
    instagram = (f"{linha_publi}{pub['instagram']['legenda']}\n\n{hashtags(pub['instagram']['hashtags'])}\n\n"
                 f"---\nAo postar:\n- Marcar 'Informação de IA' (voz sintética).\n"
                 + ("- Ativar 'Parceria paga / conteúdo de marca'.\n" if publi else "")
                 + f"- Palavras-chave: {chaves}\n")
    yt = pub["youtube"]
    youtube = (f"TÍTULO: {yt['titulo']}\n\nDESCRIÇÃO:\n{linha_publi}{yt['descricao']}\n\n{hashtags(yt['hashtags'])}\n\n"
               f"---\nAo postar:\n- 'Conteúdo alterado ou sintético': Não (animação, sem cena realista).\n"
               + ("- Marcar 'Inclui promoção paga'.\n" if publi else "")
               + f"- Palavras-chave: {chaves}\n")
    if any(p in json.dumps(roteiro, ensure_ascii=False).lower() for p in ("cdb", "tesouro", "ação", "fundo", "invest")):
        tiktok, instagram, youtube = (t.replace("\n\n#", f"\n\n{AVISO_INVEST}\n\n#", 1) for t in (tiktok, instagram, youtube))
    return {"tiktok.txt": tiktok, "instagram.txt": instagram, "youtube.txt": youtube}


def marcar_backlog(conta_dir, ideia_id: str) -> None:
    backlog = conta_dir / "backlog.md"
    linhas = backlog.read_text(encoding="utf-8").splitlines()
    backlog.write_text("\n".join(l.replace("- [ ]", "- [x]", 1) if l.startswith(f"- [ ] {ideia_id} ") else l
                                 for l in linhas) + "\n", encoding="utf-8")


def main() -> None:
    pasta = (RAIZ / sys.argv[1]).resolve()
    conta_dir = pasta.parent.parent
    roteiro = ler_json(pasta / "roteiro.json")
    producao = ler_json(pasta / "producao.json")
    revisao = (pasta / "revisao.md").read_text(encoding="utf-8").splitlines()[0].lstrip("# ").strip() \
        if (pasta / "revisao.md").exists() else "SEM REVISAO"

    publicar = pasta / "publicar"
    publicar.mkdir(exist_ok=True)
    for nome, conteudo in textos(roteiro).items():
        (publicar / nome).write_text(conteudo, encoding="utf-8")

    marcar_backlog(conta_dir, roteiro.get("ideia_id", ""))
    registro = {
        "video_id": pasta.name, "data": f"{date.today()}", "tema": roteiro["tema"],
        "gancho_tipo": roteiro.get("gancho_tipo"), "templates": producao["templates"],
        "musica": producao["musica"], "duracao_s": producao["duracao_s"],
        "afiliado": roteiro.get("afiliado", False), "revisao": revisao,
    }
    with open(conta_dir / "historico.jsonl", "a", encoding="utf-8") as f:
        f.write(json.dumps(registro, ensure_ascii=False) + "\n")

    with open(EXPERIMENTOS, "a", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        for plataforma in ("tiktok", "instagram", "youtube"):
            w.writerow([pasta.name, conta_dir.name, registro["data"], registro["tema"], registro["gancho_tipo"],
                        registro["duracao_s"], "/".join(registro["templates"]), registro["musica"] or "",
                        registro["afiliado"], plataforma, "", "", "", revisao])
    print(json.dumps({"publicar": str(publicar.relative_to(RAIZ)), "revisao": revisao}, ensure_ascii=False))


if __name__ == "__main__":
    main()
