---
description: Produz vários vídeos seguidos para uma conta
argument-hint: <conta> <quantidade>
---

Argumentos: `$ARGUMENTS` (1º = conta, 2º = quantidade). Produza essa quantidade de vídeos para a conta, um de cada vez, seguindo exatamente os passos de `.claude/commands/video.md` (leia-o uma vez).

- Renders em série, nunca em paralelo (Mac com 8 GB de RAM).
- Se um vídeo falhar no pipeline, registre o erro e siga para o próximo.
- No fim, responda com uma tabela curta: pasta, tema, duração, APROVADO/REPROVADO.
