# Decisões do projeto (etapa 2, 03/12/2026)

| Tema | Decisão | Implicação |
|---|---|---|
| Nicho | Finanças pessoais | Checagem de fatos rigorosa no Revisor; sem promessa de ganho; aviso "não é recomendação de investimento" quando couber |
| Contas | 1 nicho na Fase 1, contas novas | TikTok em conta **pessoal** (Creator Rewards) |
| Renda | Views + afiliados | Na TikTok, separar vídeos de "views" (som em alta permitido) e de "afiliado" (só trilha livre + "publi"). Ver `regras-plataformas-2026-12.md` |
| Visual | Pixel art retrô com mascote Cofrinho (mudou após o MVP) | 14 visuais Remotion; visual novo a cada 1–2 frases |
| Voz | Chatterbox, voz padrão PT | Trocada após o MVP (Kokoro soou robótica); ~20 min de narração por vídeo |
| Tempo do usuário | 30–60 min/dia | Pasta do vídeo sai pronta para colar; inclui responder comentários |

## Ambiente
- Mac M3, 8 GB RAM, macOS 26.6.2.
- Node 22.21.1, Python 3.14.2 (TTS/Whisper podem exigir venv com Python 3.11/3.12), Homebrew. FFmpeg 9.1 e espeak-ng 1.52 instalados via Homebrew; uv disponível.
- Disco: 13 GB livres após limpeza (03/12/2026). Projeto estimado em 3–5 GB + renders (20–50 MB/vídeo; apagar após postar).
- 8 GB RAM: preferir modelos leves (TTS e Whisper pequenos/médios, renders em série, não em paralelo).
- Plugin Remotion 4.0.548 instalado no Claude Code.
