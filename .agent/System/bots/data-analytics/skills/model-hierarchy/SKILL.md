---
name: model-hierarchy
description: Escolha perfil, modelo e effort para trabalho delegado conforme o repositório e o runtime. Use antes de iniciar ou retomar workers e subagentes.
---

# Modelo e effort para delegação

1. Leia `MODELS.md` no ref da tarefa: se o repositório tem um, ele vence. Consulte `.agent/System/model_hierarchy.md` e `.agent/Agents/` quando pertinentes. Sem `MODELS.md`, use a hierarquia local de System. Recorra ao `MODELS.md` do `_base` se o projeto não definir política própria.
2. Identifique o papel da etapa: decisão, planejamento, gate, investigação, implementação ou validação mecânica. Resolva perfil, modelo e effort na tabela do runtime e no perfil executável da revisão. Leia `.claude/agents/` para Claude ou `.codex/agents/` para Codex, quando existirem. Aliases e campos de frontmatter dependem do runtime.
3. Para subagente nativo, deixe o perfil selecionar as opções configuradas. Para uma sessão Orca, consulte `worker-start --help`. Passe `--model` e `--effort` quando o papel os definir e o runtime aceitar. Effort pode depender de model. Confira no recibo a sessão e a configuração efetivas.
4. Registre na spec papel, critério de entrega, fonte e fallback. Se o modelo do gate estiver indisponível, procure o equivalente previsto pelo projeto. Sem equivalente, registre a lacuna antes de tratar o gate como cumprido.

## Pirâmide padrão (`_base/MODELS.md`)

| Papel | `model` | `effort` |
|---|---|---|
| Decidir (sessão lead) | `opus` com advisor `fable` | `high` |
| Planejar e sintetizar (`orchestrator`, `prd-writer`) | `fable` | `high` |
| Aprovar no gate final (`code-reviewer`) | `opus` | `xhigh` |
| Investigar e auditar | `opus` | `xhigh` |
| Escrever a spec (`spec-writer`) | `opus` | `high` |
| Executar spec decidida (`implementer`) | `sonnet` | `high` |
| Mecânico (`qa-runner`) | `haiku` | não declarado |

- Fable só planeja e sintetiza o que outros subagentes coletaram. Revisão, gate e implementação nunca usam Fable.
- Escalada depois de duas falhas na mesma etapa: primeiro suba o effort no mesmo modelo, depois suba um tier, com o histórico do erro e o motivo registrados. Não comece um tier acima por garantia; o gate existe para isso.
- Cota semanal do Fable comprovadamente esgotada: retome só a etapa pendente de `prd-writer` ou `orchestrator` em Opus com effort `high`. No Claude Code, repita a chamada `Agent` com o mesmo `subagent_type`, o contexto e o estado da tarefa, passando `model: opus` e `effort: high`. Fable segue como padrão para trabalho novo. O `fallbackModel` do Claude Code não dispara por limite de uso. [Documentação do Claude Code](https://code.claude.com/docs/en/model-config#fallback-model-chains)

## Limites

Modelo e effort da sessão de cada bot e de cada automação são configuração do dono: não altere `.claude/settings.json` do bot nem `--model`/`--effort` de automação, e não proponha troca. Esta hierarquia e a escalada valem só para workers e subagentes que você inicia. Falha recorrente da sessão do bot: relate ao dono com evidência.

A hierarquia orienta delegações já autorizadas. Leitura e coordenação executadas diretamente seguem os critérios de evidência da tarefa.
