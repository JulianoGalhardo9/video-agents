# Restrições técnicas

## Orçamento
- Usar APENAS a assinatura Claude Pro. Nada de APIs pagas de imagem, vídeo ou voz.
- Ferramentas gratuitas/open source rodando localmente são permitidas.
- **Licença para uso comercial:** o conteúdo será monetizado. Para cada ferramenta (TTS, Remotion, Manim, Motion Canvas, fontes, músicas), verificar a licença e confirmar que permite uso comercial ANTES de adotá-la. Exemplo de atenção: alguns modelos de TTS, como o XTTS, podem ter licença restrita a uso não comercial. Confirmar, não presumir.

## Como gerar o conteúdo
- O Claude não gera imagem, vídeo nem áudio nativamente.
- Visuais: criados por código (Remotion, Manim, Motion Canvas, HTML/SVG animado, FFmpeg). Avaliar as opções e recomendar a melhor combinação.
- Narração: TTS local gratuito em PT-BR (ex.: Piper, Kokoro, Coqui XTTS). Avaliar qualidade em PT-BR, velocidade e licença.
- Legendas sincronizadas: Whisper local.

## Quais etapas usam LLM e quais viram script
Princípio: o modelo só entra onde há julgamento criativo. O trabalho repetitivo vira script.

| Etapa | Usa LLM? |
|---|---|
| Tendências (pesquisa e filtro de ideias) | Sim |
| Roteirista (ganchos e roteiro) | Sim |
| Revisor de qualidade/originalidade | Sim (comparação com vídeos anteriores) |
| Analista de métricas | Sim |
| Geração das cenas | Parcial (templates reutilizáveis; o modelo só preenche conteúdo) |
| Narração (TTS) | Não, script |
| Legendas (Whisper) | Não, script |
| Montagem/render (FFmpeg) | Não, script |
| Organização de pastas, planilhas, calendário | Não, script |

## Limites de uso do Claude Pro
- Há limite por sessão de 5 horas e limite semanal (visível em Configurações > Uso).
- Meta de longo prazo: chegar perto de 10 vídeos por dia, sem estourar o limite no começo da semana.
- **O 10/dia é uma meta, não uma premissa.** O MVP deve medir o consumo real de um vídeo em % do limite. Com esse número, estimar o teto diário real. Se não fechar, ajustar o plano antes de construir o resto.
- Otimizações: templates reutilizáveis de cenário, personagens e estilo; produção em lotes; scripts no lugar do modelo; contexto enxuto (ler só o necessário de `docs/`).
- Vídeos mais longos consomem mais limite. Considerar testar durações diferentes por plataforma.

## Publicação
- NÃO publicar automaticamente. Cada vídeo sai em pasta organizada para eu revisar e postar manualmente.
- Conteúdo da pasta de cada vídeo:
  - `.mp4` final limpo, sem marca d'água
  - legenda/descrição por plataforma
  - hashtags
  - título do Shorts
  - palavras-chave sugeridas
  - som em alta sugerido para eu adicionar no app (quando fizer sentido)
  - link de afiliado e chamada para ação (quando houver)
  - sinalização de publicidade e de conteúdo gerado/alterado por IA, quando exigida

## Critérios de aceite de um vídeo "pronto"
- Resolução 1080x1920, 9:16.
- Duração dentro do alvo definido para a plataforma.
- Áudio sem cortes, volume normalizado, música livre de direitos e mais baixa que a voz.
- Legenda legível (contraste e tamanho), dentro da área segura da tela, sincronizada.
- Sem erros de pronúncia óbvios nem informações factuais incorretas.
- Nenhuma marca d'água de plataforma.
- Registrado no arquivo de experimentos.

## Agente de Tendências: limites reais
- Algumas fontes (ex.: TikTok Creative Center) exigem login e JavaScript e podem não ser acessíveis por busca na web.
- O agente deve dizer claramente o que conseguiu e o que não conseguiu levantar.
- Prever um arquivo onde eu colo manualmente sons e formatos em alta que eu vir nos apps.

## Meu ambiente
- Computador/sistema operacional: a perguntar na rodada de perguntas.
