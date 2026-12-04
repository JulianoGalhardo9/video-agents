# Plano de execução

Regra geral: uma etapa por vez. Só avançar quando eu confirmar.

## Fase 0: Construção
- Pesquisa das regras atuais das plataformas.
- Rodada de perguntas.
- Verificação de viabilidade técnica e licenças.
- Arquitetura, CLAUDE.md, subagentes e slash commands.
- 1 vídeo de ponta a ponta (MVP), atendendo aos critérios de aceite de `restricoes-tecnicas.md`.
- Medir o consumo real do limite do Claude por vídeo e estimar o teto diário.

## Fase 1: Validação (2 semanas)
- 2 a 3 vídeos por dia.
- Testar ganchos, formatos, duração e horários, uma variável por vez.
- Registrar tudo no arquivo de experimentos, incluindo o consumo do limite.

## Fase 2: Foco
- Analisar as métricas e concentrar energia na plataforma e nos formatos que responderem melhor.

## Fase 3: Escala
- Só então aumentar a produção, dentro do que o limite do Claude permitir.

## Agentes previstos (a refinar na arquitetura)
1. **Tendências** (LLM): pesquisa o que está em alta, filtra pelo nicho, entrega ideias priorizadas com justificativa, evita temas repetidos e indica quais combinam com afiliado.
2. **Roteirista** (LLM): várias opções de gancho com prós e recomendação, roteiro completo com chamada para ação.
3. **Cenas** (templates + LLM só para o conteúdo): animações via código seguindo o guia de identidade.
4. **Narrador** (script): TTS local, mesma voz da conta, sincronizado com as cenas.
5. **Editor** (script): montagem, legendas com Whisper, música livre, 9:16 sem marca d'água.
6. **Revisor de Qualidade/Originalidade** (LLM): confere os critérios de aceite e compara com vídeos anteriores.
7. **Analista** (LLM): lê a planilha de métricas e propõe o próximo teste.

Sugerir mudanças se fizer sentido (dividir, juntar ou adicionar agentes).
