# Ferramentas e licenças (etapa 3, 03/12/2026)

| Função | Ferramenta | Licença | Uso comercial | Observação |
|---|---|---|---|---|
| Animação | **Remotion** 4.x | Remotion License (source-available) | Sim: grátis para pessoa física ou equipe de até 3 pessoas; render automatizado liberado | Acima de 3 pessoas exige Company License. Telemetria só no render client-side |
| Narração (principal) | **Kokoro-82M** (vozes pf_dora, pm_alex, pm_santa) | Apache-2.0 (pesos) | Sim | ~330 MB, roda em CPU. Usa espeak-ng (GPLv3) só como programa local: a GPL não se aplica ao áudio gerado. Qualidade PT-BR sem nota oficial → testar de ouvido |
| Narração (alternativa) | **Chatterbox Multilingual pt-br** (Resemble AI) | MIT | Sim | Qualidade provavelmente superior, mas ~2 GB + PyTorch; exemplos oficiais só em CUDA (MPS no Mac não confirmado); 8 GB RAM é apertado. Áudio sai com marca d'água inaudível (Perth) |
| Descartadas | XTTS-v2, F5-TTS, Phonon pt | Não comerciais | **Não** | — |
| Descartada | Piper pt_BR (faber etc.) | Varia por voz; faber consta como não comercial (fonte secundária) | Incerto | — |
| Legendas | **whisper.cpp** (via `@remotion/install-whisper-cpp`) | MIT | Sim | Metal no M3. Modelo `small` (466 MB) ou `medium` (1,5 GB). Texto da legenda corrigido pelo roteiro |
| Montagem/áudio | **FFmpeg** (Homebrew) | LGPL/GPL | Sim | Licença vale para o programa, não para os vídeos |
| Fontes | Google Fonts (ex.: Inter, Montserrat) | SIL OFL | Sim | Registrar a fonte usada por conta |
| Música | **Pixabay Music** | Pixabay Content License | Sim, inclusive monetizado | Guardar a página/licença de cada faixa; se vier reivindicação de Content ID, contestar com o comprovante |
| Música (só YouTube) | YouTube Audio Library | Termos do YouTube | Sim no YouTube | Uso fora do YouTube não confirmado → não usar em TikTok/Instagram |

Descartados para animação: Manim (MIT, bom para matemática, mas instalação pesada) e Motion Canvas (MIT, menos automatizável). Remotion cobre motion graphics e legendas no mesmo projeto.

## Decisão de voz (03/12/2026)
- **Voz escolhida: Kokoro `pm_santa`** (masculina), após teste de ouvido das 3 vozes PT-BR.
- Medido no M3: ~15 s de áudio gerados em ~4,5 s; pico de RAM 1,6 GB; venv em `tts/.venv` (Python 3.12, 0,9 GB).
- Chatterbox não instalado (economia de 3–5 GB).
- Script de amostra: `tts/amostra_kokoro.py`.

## Fontes
[Remotion License FAQ](https://www.remotion.dev/docs/license/faq) · [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) · [Kokoro VOICES.md](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) · [Chatterbox](https://huggingface.co/ResembleAI/chatterbox) · [Chatterbox pt-br](https://huggingface.co/ResembleAI/Chatterbox-Multilingual-pt-br) · [whisper.cpp](https://github.com/ggml-org/whisper.cpp) · [Pixabay License](https://pixabay.com/service/license-summary/) · [Pixabay Terms](https://pixabay.com/service/terms/) · [YouTube Audio Library](https://support.google.com/youtube/answer/3376882)
