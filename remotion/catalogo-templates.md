# Catálogo de templates de cena

O Roteirista só usa os templates abaixo, preenchendo `tela` com os campos indicados. A duração de cada cena vem da narração (script), não do roteiro.

| Template | Uso | Campos de `tela` |
|---|---|---|
| `gancho_texto` | Abertura com frase de impacto | `titulo` (até 8 palavras), `destaque` (palavra a colorir) |
| `numero_grande` | Um número que conta até o valor | `valor` (número), `prefixo`, `sufixo`, `rotulo`, `cor` (`verde`/`vermelho`/`amarelo`) |
| `comparacao` | A vs B lado a lado | `a` {`titulo`, `valor`}, `b` {`titulo`, `valor`}, `vencedor` (`a`/`b`/`nenhum`) |
| `grafico_barras` | Até 5 barras | `titulo`, `itens` [{`rotulo`, `valor`}], `unidade` |
| `grafico_linha` | Evolução no tempo | `titulo`, `pontos` [{`x`, `y`}], `unidade` |
| `lista_passos` | 2 a 4 passos revelados um a um | `titulo`, `passos` [texto curto] |
| `icone_frase` | Ícone + frase curta | `icone` (`moeda`, `cofre`, `grafico`, `alerta`, `cartao`, `casa`, `relogio`, `calendario`), `frase` |
| `alerta` | Erro comum / cuidado | `titulo`, `texto` |
| `cta` | Fechamento | `texto`, `acao` (`seguir`/`salvar`/`link_bio`) |

Templates serão implementados em Remotion na etapa 6. Novos templates entram aqui antes de serem usados.
