# Catálogo de visuais (estilo pixel art)

O vídeo é uma sequência de **batidas**: 1 frase curta de fala = 1 batida (~2–3 s). Cada batida pode ter:
- `etiqueta` (opcional): chip rosa acima do título, 1–3 palavras ("pegadinha do banco").
- `titulo` (opcional): até 7 palavras; trechos entre `*asteriscos*` ficam em dourado.
- `visual`: um dos tipos abaixo, com os campos indicados.
- `mascote`: pose do Cofrinho no canto (`neutro`, `feliz`, `surpreso`, `triste`). Some sozinho no visual `mascote`.

Batidas seguidas com **o mesmo** `titulo`/`etiqueta` ou **o mesmo** `visual` (idêntico) mantêm o elemento na tela sem reanimar: use isso para segurar um gráfico por 2–3 frases e trocar só o título, ou vice-versa.

| `tipo` | Uso | Campos |
|---|---|---|
| `numero` | Um número que conta até o valor | `valor` (número), `prefixo`, `sufixo`, `rotulo`, `cor` (`verde`/`vermelho`/`ouro`/`ciano`/`rosa`) |
| `card` | Painel com 1–4 linhas rótulo/valor | `etiqueta`, `linhas` [{`rotulo`, `valor`, `cor`}] |
| `barras` | 2–4 barras em blocos | `itens` [{`rotulo`, `valor` (número), `cor`}], `prefixo` ("R$ "), `unidade` (sufixo, "%") |
| `comparacao` | A vs B | `a` {`titulo`, `valor`}, `b` {`titulo`, `valor`}, `vencedor` (`a`/`b`/`nenhum`) |
| `app_banco` | Tela de app de banco com extrato | `titulo`, `saldo`, `itens` [{`descricao`, `valor` ("+R$ 617" / "-R$ 50")}] (até 4) |
| `chat` | Conversa digitada | `mensagens` [{`de` (`voce`/`outro`), `nome`, `texto`}] (até 4) |
| `lista` | 2–4 itens revelados | `itens` [texto curto], `marca` (`numero`/`check`/`x`) |
| `icones` | 1–6 ícones pixel | `icones` [`moeda`, `cofre`, `cartao`, `casa`, `grafico`, `alerta`, `relogio`, `calendario`, `documento`, `foguete`, `lupa`, `cadeado`], `destaque` (índice) |
| `linha` | Evolução no tempo | `pontos` [{`x`, `y`}], `unidade`, `cor` |
| `medidor` | Nível baixo/médio/alto | `rotulo`, `valor` (0–100), `faixas` (3 textos) |
| `calculadora` | Conta sendo digitada | `conta` ("10.000 × 6,17%"), `resultado` ("R$ 617") |
| `alerta` | Cuidado / erro comum | `texto` |
| `mascote` | Cofrinho grande com balão | `fala` (curta), `pose` |
| `cta` | Fechamento | `acao` (`seguir`/`salvar`/`link_bio`/`comentar`), `texto`, `palavra` (para `comentar`) |

Novos visuais entram aqui antes de serem usados.
