# Video Agents

Sistema que produz vídeos verticais (1080x1920) faceless, narrados em PT-BR, para TikTok, Reels e Shorts. Conta ativa: `financas` (finanças pessoais, motion graphics).

## Regras de trabalho
- Uma etapa por vez; só avançar quando o usuário confirmar. Respostas curtas, em PT-BR.
- Dizer quando algo é estimativa ou hipótese.
- Orçamento: só a assinatura Claude Pro + ferramentas locais gratuitas com licença comercial confirmada (ver `docs/ferramentas-e-licencas.md`).
- Nunca publicar automaticamente. Cada vídeo termina em `contas/<conta>/videos/<pasta>/publicar/` para o usuário postar.
- Economia de limite: modelo só onde há julgamento criativo (Roteirista, Revisor, Tendências, Analista, todos em Sonnet). O resto é script em `pipeline/`. Ler só o arquivo de `docs/` necessário para a tarefa.

## Segurança e GitHub (repo PÚBLICO)
Repo: https://github.com/JulianoGalhardo9/video-agents (público). Tudo que sobe fica visível para qualquer pessoa.
- **Autorização:** o Claude pode fazer commit e push sozinho, **somente** depois de rodar `bash pipeline/checar_seguranca.sh` com o stage pronto e ela passar. Se falhar, não subir: corrigir ou avisar o usuário.
- **Nunca subir:** senhas, tokens, chaves de API, `.env`, e-mail pessoal, telefone, dados de login das contas, links de afiliado com ID, dados de pagamento, métricas e receitas (`metricas.csv`, `experimentos.csv`, análises), vídeos e áudios gerados, modelos e ambientes (`.venv`, `node_modules`). O `.gitignore` já cobre isso; não removê-lo nem usar `git add -f`.
- Commits usam o e-mail noreply do GitHub (configurado só neste repo), nunca o e-mail pessoal.
- Antes de cada commit, revisar `git diff --cached` além do script: o script pega padrões, não contexto (ex.: nome real de @ de conta ainda não divulgado).
- Na dúvida se algo é sensível, não subir e perguntar.

## Mapa de `docs/` (ler só quando precisar)
| Arquivo | Conteúdo | Quando consultar |
|---|---|---|
| `restricoes-tecnicas.md` | Orçamento, o que é LLM × script, limites do Pro, conteúdo da pasta de publicação, critérios de aceite | Ao mexer no pipeline ou validar um vídeo "pronto" |
| `estrategia-conteudo.md` | Ganchos, retenção, duração, repetição, volume, horários, métricas | Ao escrever roteiros, planejar testes ou calendário |
| `monetizacao-e-riscos.md` | Requisitos de monetização, afiliados, transparência, riscos | Ao decidir afiliado/publi ou avaliar riscos |
| `plano-fases.md` | Fases 0–3 e agentes previstos | Ao planejar a próxima fase |
| `regras-plataformas-2026-12.md` | Regras atuais (dez/2026) de YouTube, TikTok, Meta, CONAR + tarefas do usuário | Ao gerar textos de publicação, rótulos de IA, "publi", duração por plataforma |
| `decisoes-projeto.md` | Nicho, voz, visual, renda, ambiente do Mac (8 GB RAM, disco) | Ao instalar algo ou criar conta nova |
| `ferramentas-e-licencas.md` | Ferramentas escolhidas e licenças | Antes de adotar qualquer ferramenta, fonte ou música |
| `arquitetura.md` | Fluxo, agentes, comandos, pastas | Ao alterar o sistema |

## Comandos
- `/ideias <conta>`: Tendências gera ideias para `backlog.md` (semanal).
- `/video <conta>`: produz um vídeo de ponta a ponta.
- `/lote <conta> <n>`: n vídeos seguidos.
- `/analisar`: Analista lê `experimentos/metricas.csv` e propõe o próximo teste.

## Onde fica cada coisa
- Identidade da conta: `contas/<conta>/identidade.md` (todos os agentes seguem).
- Catálogo de cenas: `remotion/catalogo-templates.md` (o Roteirista só usa templates listados).
- Histórico para evitar repetição: `contas/<conta>/historico.jsonl`.
- Licenças de música: `assets/musica/licencas.csv`.
- TTS: Chatterbox (voz padrão PT) em `tts/.venv-chatterbox`, chamado por `pipeline/produzir.py`; Kokoro em `tts/.venv` (também roda os scripts do pipeline). Motor em `MOTOR_TTS` de `pipeline/comum.py`. FFmpeg, espeak-ng e whisper-cpp via Homebrew.
