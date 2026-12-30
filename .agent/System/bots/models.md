# Modelo, effort e advisor dos bots do Orca

Política das **sessões dos bots** (o chat principal de cada bot e suas automações). Vale para qualquer repositório e não descreve nenhum. Não confunda com [`model_hierarchy.md`](../model_hierarchy.md) e [`MODELS.md`](../../../MODELS.md): eles tratam de workers e subagentes que um bot inicia, com escalada de effort. Aqui a família e o effort da sessão do bot são **fixos**; a versão é sempre a última.

Decisão do dono, 2026-12-07 (modelo e effort fixos), atualizada em 2026-12-16 (calibragem dos chats e advisor) e em 2026-12-29 (sem versão fixa).

## Tabela

| Bot | Modelo | Effort | Advisor |
|---|---|---|---|
| `assistant` | `sonnet` | medium | `opus` |
| `tasker` | `sonnet` | high | `opus` |
| `data-analytics` | `sonnet` | medium | `opus` |
| `deploy-watch` | `sonnet` | medium | `opus` |
| `qa` | `sonnet` | medium | `opus` |
| `mobile-release` | `sonnet` | high | `opus` |
| `treinador` | `sonnet` | medium | `opus` |
| `pull-request-review` | `sonnet` | medium | `fable` |
| `professor` | `opus` | high | `fable` |
| `security` | `fable` | high | `fable` |
| `triagem` | `sonnet` | medium | `opus` |
| `workspace-cleanup` | `haiku` | medium | `sonnet` |

Regra de composição, sempre crescente (dono, 2026-12-16 e 2026-12-18): o advisor é o modelo um degrau acima. Haiku usa Sonnet, Sonnet usa Opus, Opus usa Fable, e o Fable usa Fable. Um bot tem um advisor só para o chat e as automações; o `pull-request-review` tem chat em Sonnet e automação em Opus, e vale o degrau da automação (Fable), que concentra o volume.

Modelo é sempre o apelido (`sonnet`, `opus`, `fable`, `haiku`), nunca um ID com versão: o apelido acompanha a última lançada. Effort: `low`, `medium`, `high`, `xhigh`.

## Automações

Cada automação grava o próprio modelo e effort (`orca automations edit <id> --model --effort`) e herda o advisor do bot.

| Função | Modelo | Effort |
|---|---|---|
| Revisão de PR (abertura e push) | `opus` | high |
| Varredura de segurança e pentest | `fable` | high |
| Análise diária de dependências | `opus` | high |
| Revisão semanal de skills | `opus` | high |
| Deploy de produção, release noturna | `sonnet` | high |
| Fila automática, rodada diária e painel de status | `sonnet` | high |
| Deploy de homologação, QA noturno | `sonnet` | medium |
| Triagem (issue nova e rodada diária) | `sonnet` | medium |
| Validação de repositórios locais e limpeza de workspaces | `haiku` | medium |

## Como aplicar

1. O modelo do chat vem do padrão que o Orca guarda por bot e **vence** o `.claude/settings.json`: `orca bot set --bot <nome> --model <apelido> --effort <nível>`. Grave também `model`, `effortLevel` e `advisorModel` no `.claude/settings.json` do bot.
2. O `advisorModel` é um por bot e vale para o chat e para as automações dele. Não há advisor por automação. O `orca bot set` não tem opção de advisor.
3. A mudança vale para o chat no turno seguinte. Um chat que já tinha contexto grande volta ao padrão só ao reiniciar: o bot grava o estado nos itens, escreve um resumo e roda `orca bot new-chat` no próprio Home Chat.
4. Confira no processo vivo (`--model` e `--effort` na linha de comando do `claude`) ou no `model` da última resposta do transcript. Não confie só no arquivo.

## Workers executores no Antigravity

Decisão do dono, 2026-12-18: planejamento e orquestração são sempre Fable e a spec é sempre escrita por Claude Opus `high`; depois dela, o worker executor (implementação, testes, docs, migração) inicia com `--agent antigravity` e um modelo Gemini 4, para poupar a cota da Anthropic. O effort vai no id do modelo.

| Tier | Onde roda | Modelo |
|---|---|---|
| Mecânica | Antigravity | `gemini-4-neon-low` |
| Simples | Antigravity | `gemini-4-neon-medium` |
| Média | Antigravity | `gemini-4-neon-high` |
| Investigação | Claude | `opus` `high` (`xhigh` após falha) |
| Alta com spec executável | Antigravity | `gemini-4-neon-high` + gate Opus `xhigh` |
| Alta nas exceções (decisão aberta, P0, segredo, pagamento real, migration destrutiva, falha dupla) | Claude | `opus` `xhigh` |

Neon em todos os tiers braçais: no Terminal-Bench 4.1 o Hydrogen pontuou menos e custou mais por tarefa que o Neon. Carbon só na escalada. Detalhe e ressalvas em [MODELS.md §6.1](../../../MODELS.md#61-mão-de-obra-no-antigravity-worker-orca).

Um agente do Antigravity jamais roda plano, spec ou decisão: só o trabalho braçal, depois que a spec existe. Claude dentro do Antigravity gasta crédito rápido, então o Antigravity roda só Gemini 4. O mapa é inicial e se ajusta pelo consumo (`/credits` e `/usage` no CLI). A qualidade de código dos Gemini 4 neste fluxo não foi medida: o gate em Claude continua.

Ficam em Claude: planejamento e orquestração (Fable), spec (Opus `high`), sessões dos bots, automações, revisão e gate (Opus `xhigh`), Security, investigação e tarefa de alto risco. O Antigravity não executa hooks do Claude Code nem lê `.claude/skills`: a spec do worker manda ler `AGENTS.md` e `.agent` e repete a proibição de `--no-verify`. Confira os ids com `agy models`.

## Limites

- **Não troque** modelo ou effort de bot ou automação, nem proponha troca, sem pedido explícito do dono. Falha recorrente: relate ao dono com evidência.
- **Cota do Fable.** A conta já bateu o limite semanal. Fable em advisor e em Security gasta essa cota. Se ela apertar, tire o Fable primeiro do advisor da revisão de PR.
- **Advisor da revisão de PR.** O chat é Sonnet e a automação é Opus, mas o advisor é um só por bot. Ficou Fable porque quase todo o volume vem da automação.
- **Fable só para planejar e sintetizar**; revisão e gate usam Opus `xhigh`; implementação nunca usa Fable. Detalhes em [`model_hierarchy.md`](../model_hierarchy.md).
- **Workers não entram nesta tabela.** Seguem o `MODELS.md` do repositório e a escalada de effort.

## Fonte

Documentação oficial: [effort](https://platform.claude.com/docs/en/build-with-claude/effort), [models overview](https://platform.claude.com/docs/en/models/overview) e [advisor tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/advisor-tool). Esta página é a origem; as cópias nos bots instalados seguem dela.
