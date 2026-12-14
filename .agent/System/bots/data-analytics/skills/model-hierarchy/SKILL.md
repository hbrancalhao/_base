---
name: model-hierarchy
description: Escolha perfil, modelo e effort para trabalho delegado conforme o repositório e o runtime. Use antes de iniciar ou retomar workers e subagentes.
---

# Modelo e effort para delegação

1. Leia `MODELS.md` no ref da tarefa. Consulte `.agent/System/model_hierarchy.md` e `.agent/Agents/` quando pertinentes. Sem `MODELS.md`, use a hierarquia local de System. Recorra ao `_base` se o projeto não definir política própria.
2. Identifique o papel da etapa: decisão, gate, investigação, implementação ou validação mecânica. Resolva perfil, modelo e effort na tabela do runtime e no perfil executável da revisão. Leia `.claude/agents/` para Claude ou `.codex/agents/` para Codex, quando existirem. Aliases e campos de frontmatter dependem do runtime.
3. Para subagente nativo, deixe o perfil selecionar as opções configuradas. Para uma sessão Orca, consulte `worker-start --help`. Passe `--model` e `--effort` quando o papel os definir e o runtime aceitar. Effort pode depender de model. Confira no recibo a sessão e a configuração efetivas.
4. Registre na spec papel, critério de entrega, fonte e fallback. Se o modelo do gate estiver indisponível, procure o equivalente previsto pelo projeto. Sem equivalente, registre a lacuna antes de tratar o gate como cumprido.

Modelo e effort da sessão de cada bot e de cada automação são fixos por decisão do dono: não altere `.claude/settings.json` do bot nem `--model`/`--effort` de automação, e não proponha troca. Esta hierarquia e a escalada valem só para workers e subagentes que você inicia. Falha recorrente da sessão do bot: relate ao dono com evidência.

Fable (decisão do dono, 2026-12-07): só para planejar e sintetizar o que outros subagentes coletaram (`orchestrator`, `prd-writer`, advisor da sessão lead e a síntese das varreduras do Security). Revisão e gate (`code-reviewer`) usam `opus` `xhigh`; implementação nunca usa Fable.

Quando houver confirmação de que a cota semanal do Fable se esgotou, retome apenas a etapa pendente de `prd-writer` ou `orchestrator` em Opus com effort `high`. No Claude Code, repita a chamada `Agent` com o mesmo `subagent_type`, o contexto e o estado da tarefa, passando `model: opus` e `effort: high`, conforme o `MODELS.md` do repositório. Fable segue como padrão. O `fallbackModel` do Claude Code não dispara por limite de uso. [Documentação do Claude Code](https://code.claude.com/docs/en/model-config#fallback-model-chains)

A hierarquia orienta delegações já autorizadas. Leitura e coordenação executadas diretamente seguem os critérios de evidência da tarefa.
