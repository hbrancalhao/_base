---
name: agent-roster
description: Escolha o perfil do repositório para investigar, implementar, testar ou revisar. Use ao preparar a spec de um worker ou subagente.
---

# Perfis de agente

Abra `.agent/Agents/README.md` e `WORKFLOW.md` da revisão. Confira os perfis executáveis e aplique [model-hierarchy](../model-hierarchy/SKILL.md). `.agent/Agents/` documenta responsabilidades. O diretório de agentes do runtime define a configuração executável.

| Etapa | Perfil a procurar no repositório |
|---|---|
| Causa raiz | `bug-investigator`; o Tasker usa o procedimento `debugger` |
| Melhoria ou feature | `enhancement-analyst` ou perfis de exploração e planejamento conforme `plan` |
| PRD, spec e implementação | `prd-writer`, `spec-writer`, `implementer` |
| Quality gate | `qa-runner` para verificar e `code-reviewer` para decidir pelo diff |
| Mudança sensível | `security-auditor` para análise estática defensiva e `architecture-reviewer` para boundaries e tradeoffs |
| Design | Perfis de UX, marca e UI do repo quando a tarefa pede novo design |

Use um perfil nativo quando disponível e autorizado. Quando o perfil existir só como documentação, passe o trecho pertinente na spec da sessão autorizada e aplique a hierarquia. A spec leva objetivo, revisão, contexto, restrições, condições de parada e evidência de saída. Quando o repo fornecer `.agent/Prompts/_context/`, carregue o pack da revisão.

Leia [dev-workflow](../dev-workflow/SKILL.md) para a ordem dos procedimentos. Exemplos podem usar imports ou comandos legados. Para implementar, siga o `AGENTS.md`, `.agent/System`, ADRs pertinentes e decisões do dono.
