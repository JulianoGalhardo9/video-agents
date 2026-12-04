---
description: Produz um vídeo de ponta a ponta para uma conta
argument-hint: <conta> [id da ideia]
---

Argumentos: `$ARGUMENTS` (1º = conta; 2º opcional = id da ideia, senão a próxima de maior prioridade). Não leia `docs/` a menos que algo falhe.

1. Rode `tts/.venv/bin/python pipeline/novo_video.py <conta> [id]`. Ele escolhe a ideia, cria a pasta do vídeo e imprime em JSON: `pasta`, `ideia` e `repeticao` (resumo dos últimos vídeos).
2. Chame o subagente **roteirista** passando a ideia, a pasta, a conta e o resumo `repeticao`.
3. Rode `tts/.venv/bin/python pipeline/produzir.py <pasta>` (narração, legendas, render, mixagem e `qa.json`). Se falhar, mostre o erro ao usuário e pare.
4. Chame o subagente **revisor** passando a pasta e o resumo `repeticao`.
5. Rode `tts/.venv/bin/python pipeline/pacote.py <pasta>` (monta `publicar/`, registra em `historico.jsonl` e `experimentos/experimentos.csv`).
6. Responda ao usuário em até 5 linhas: pasta, tema, gancho, duração, APROVADO/REPROVADO (com os problemas, se houver). Se reprovado, não corrija: só avise.
