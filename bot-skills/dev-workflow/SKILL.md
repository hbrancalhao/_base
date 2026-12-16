---
name: dev-workflow
description: Converta uma issue em investigação ou implementação usando os procedimentos e artefatos do repositório. Use para escolher debugger, plan, spec, task, validate ou review.
---

# Fluxo de desenvolvimento

Leia `AGENTS.md` e instruções mais próximas da mudança, `.agent/README.md`, o perfil do projeto (`.agent/System/project_profile.md`), `MODELS.md`, `.agent/SOPs/orchestration_workflow.md` e guias pertinentes de `.agent/System`. Para UI, leia `DESIGN.md` se existir. Use [o roteiro de contexto do projeto](references/contexto-do-projeto.md), [agent-roster](../agent-roster/SKILL.md) e [model-hierarchy](../model-hierarchy/SKILL.md).

1. Classifique a issue. Bug descreve regressão ou comportamento fora do esperado. Melhoria ajusta comportamento existente. Feature cria capacidade. Uma decisão de produto em aberto vai ao dono com o efeito de cada opção.
2. Para o Tasker, bug segue `debugger` → `spec` → `task`, e melhoria ou feature, `plan` → `spec` → `task`. Não use `/debug`, que pode corrigir e commitar diretamente, sem spec nem gate. A classificação e a decisão de produto precedem a escrita.
3. Resolva cada procedimento no runtime alvo. Procure os comandos e skills da revisão em `.claude/commands/`, `.codex/commands/`, `.claude/skills/`, `.codex/skills/` ou `.agents/skills/`. Quando a slash command não estiver registrada, leia o arquivo e aplique seu procedimento com as ferramentas disponíveis. Use os templates de `.agent/Tasks/` quando o fluxo criar PRD ou spec. Preserve as aprovações do repo e do dono e registre a decisão efetiva. A aprovação humana do PRD cabe ao dono.
4. A spec leva base, escopo, boundaries, arquivos, impactos, critérios, testes e condições de parada. Quando a Triagem tiver escrito critério de aceite (handoff `Pronta <repo>#<n>` ou comentário dela na issue), copie-o literalmente na spec e exija prova de cada item no corpo da PR. Use o gerenciador e os comandos do perfil (§2), os alvos Nx e o range base → head reais. Preserve hooks e decisões sobre migrations. Reporte resultados e lacunas.
5. Para código delegado, siga a worktree e a sessão do worker previstas no fluxo. Reaproveite a sessão ativa ou a branch da PR em andamento. Leitura, classificação e explicação de um diff podem ficar na sessão atual.

Vagas, PR, primeira rodada de ressalvas, merge e release seguem [auto-pipeline](../auto-pipeline/SKILL.md) no Tasker.
