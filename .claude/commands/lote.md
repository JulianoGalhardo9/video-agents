---
description: Produz vários vídeos seguidos para uma conta
argument-hint: <conta> <quantidade>
---

Produza `$2` vídeos para a conta `$1`, um de cada vez, seguindo exatamente os passos de `.claude/commands/video.md` (leia-o uma vez).

- Renders em série, nunca em paralelo (Mac com 8 GB de RAM).
- Se um vídeo falhar no pipeline, registre o erro e siga para o próximo.
- No fim, responda com uma tabela curta: pasta, tema, duração, APROVADO/REPROVADO.
