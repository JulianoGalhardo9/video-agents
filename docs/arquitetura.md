# Arquitetura (etapa 4, aprovada em 03/12/2026)

## Princípios
- Modelo só onde há julgamento criativo; o resto é script Python/Node.
- Agentes rodam em **Sonnet** (subagentes); Opus só para construir o sistema. Hipótese de economia a medir no MVP.
- Tendências e Analista rodam por lote (semanal), não por vídeo.
- Por vídeo, o modelo entra 2 vezes: Roteirista e Revisor.

## Decisões
- **Gancho:** o sistema usa o recomendado automaticamente; as alternativas ficam no `roteiro.json` para testes.
- **Revisor reprovou:** só avisa o usuário (sem retrabalho automático), para o gasto do limite ser previsível.
- **OpenCode / Maestri:** fora do MVP. Reavaliar na Fase 3 só se o limite do Claude for o gargalo (ex.: textos de publicação com modelo gratuito).

## Fluxo de um vídeo (`/video <conta>`)
| # | Etapa | Quem | Entrada | Saída |
|---|---|---|---|---|
| 1 | Próxima ideia | script | `backlog.md` | ideia |
| 2 | Roteirista | agente (Sonnet) | ideia, `identidade.md`, resumo do histórico | `roteiro.json` (3–5 ganchos + recomendado, fala por cena, template + dados por cena, palavras-chave, afiliado sim/não, textos por plataforma) |
| 3 | Produção | `pipeline/produzir.py` | `roteiro.json` | narração Kokoro `pm_santa`, legendas whisper.cpp alinhadas ao texto, render Remotion, mixagem FFmpeg |
| 4 | Checagem técnica | script | `.mp4` | `qa.json` (1080x1920, duração, loudness, área segura) |
| 5 | Revisor | agente (Sonnet) | roteiro, `qa.json`, resumo de repetição | `revisao.md` aprova/reprova (fatos de finanças, originalidade) |
| 6 | Pacote | script | tudo acima | `publicar/` + linha em `experimentos/experimentos.csv` |
| 7 | Usuário | humano | `publicar/` | posta |

Controle de repetição: script compara sequência de templates, música e tipo de gancho com `historico.jsonl`; o Revisor recebe só o resumo.

## Comandos
- `/ideias <conta>` — Tendências (semanal); lê também `tendencias-manuais.md`.
- `/video <conta>` — um vídeo completo.
- `/lote <conta> <n>` — n vídeos seguidos.
- `/analisar` — Analista (semanal) lê `metricas.csv` e propõe o próximo teste.

## Pastas
```
video-agents/
├─ CLAUDE.md, docs/
├─ .claude/agents/      tendencias, roteirista, revisor, analista
├─ .claude/commands/    ideias, video, lote, analisar
├─ pipeline/            scripts Python
├─ remotion/            templates de cena + tema por conta
├─ tts/                 Kokoro (.venv Python 3.12)
├─ assets/musica/       faixas + licencas.csv
├─ experimentos/        experimentos.csv, metricas.csv
└─ contas/<conta>/
   ├─ identidade.md, backlog.md, tendencias-manuais.md, historico.jsonl
   └─ videos/<data>_<nnn>_<tema>/
      ├─ roteiro.json, qa.json, revisao.md, final.mp4
      └─ publicar/ tiktok.txt, instagram.txt, youtube.txt
```
