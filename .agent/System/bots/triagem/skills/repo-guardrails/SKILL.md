---
name: repo-guardrails
description: Descubra e confira as regras severas do repositório atendido antes de classificar, liberar, testar ou
  integrar trabalho. Use para saber qual regra se aplica, onde está a fonte e o que fazer quando as fontes divergem.
---

# Regras severas do repositório

O repositório é a fonte; esta skill ensina a achá-la e lista o que é comum a todos. Leia a fonte na revisão do trabalho (worktree ou ref), não na memória. Quem não consegue cumprir uma regra para e reporta; nenhum bot relaxa regra de repositório.

## Como descobrir as regras

1. Leia nesta ordem, na worktree: `AGENTS.md` → `CLAUDE.md` e `.claude/CLAUDE.md` (os que existirem) → `MODELS.md` → `.agent/System/project_profile.md` (o perfil) → `.agent/README.md` → `.agent/System/` e `.agent/SOPs/` da área tocada.
2. Responda no perfil o que a ação exige:

| Antes de | Confira no perfil |
|---|---|
| Classificar ou liberar issue | §1 (domínio), §3 (o fluxo atende?), §8 (áreas críticas, tenancy), §9 (travas do dono) |
| Escrever código | §2 (comandos, recursos compartilhados, limites), §3 (base, quem commita), §5 (mecanismo de schema), §9 (ADRs) |
| Testar | §2 (E2E e smoke), §7 (ambiente, SHA em uso, jornadas, conta de teste) |
| Mergear ou publicar | §3, §4, §5, §7 e §9, pela skill `release-gate` |
| Mexer no app | §6 |
| Atualizar dependência | §8 (política de atualização) |

3. Abra a SOP ou ADR que o perfil aponta para a área. Caminho citado que não existe é divergência.
4. Confirme no código o que for barato confirmar: scripts do `package.json`, config de lint e de boundaries, hooks instalados, branch padrão.

## Divergência e lacuna

- **Perfil contra código, lint ou SOP do repositório:** vale o repositório. Reporte a divergência no item e proponha a correção do perfil por PR.
- **Resumo contra fonte** (tabela do `CLAUDE.md` contra `MODELS.md`, por exemplo): vale a fonte que o resumo aponta.
- **Duas regras, uma mais restritiva:** siga a mais restritiva até o dono decidir.
- **Campo vazio ou perfil ausente:** para ler, revisar ou escrever código, infira do repositório e declare a suposição. Para mergear, publicar, criar tag, aplicar migration, mexer em produção ou apagar algo, pare: Needs you.
- **Regra de outro repositório nunca serve de padrão** para preencher a lacuna deste.

## Regras comuns

| Regra | Fonte |
|---|---|
| Sessão principal só orquestra; tarefa vai para subagente especializado | `AGENTS.md`/`CLAUDE.md`, Sub-Agent Execution Protocol |
| Spawn pelo `subagent_type` de `.claude/agents/`; nunca `general-purpose` mandado ler a definição | mesma seção; `.agent/SOPs/orchestration_workflow.md` |
| Modelo e effort pelo `MODELS.md` do repositório (skill `model-hierarchy`) | `MODELS.md`, `.agent/System/model_hierarchy.md` |
| Subagente recebe `.agent/Prompts/_context/` num lote | Sub-Agent Execution Protocol |
| Implementação passa por `qa-runner` → `code-reviewer` | idem |
| Frontend nunca importa `*.dto.ts` com decorators de `class-validator`/`class-transformer` | `.agent/System/base_rules.md` |
| Lógica e estado de componente só em Facade | `AGENTS.md`/`CLAUDE.md` |
| Nunca `--no-verify` em operação Git; hook falhou → corrija ou pare e reporte o erro exato | skill `git-hooks`; SOP de commit do repositório |
| Bug: `/debugger` → `/spec` → `/task`; nunca `/debug` | `bot-pipeline-contracts`, lição 5 |
| Lição específica volta ao repositório por PR em `.agent/SOPs/` ou `.agent/Plans/learning/`; nunca editar o que o `_base` sobrescreve | `bot-pipeline-contracts`, convivência |

## Armadilhas recorrentes

- **Base da PR:** vai declarada na SPEC, com o valor do perfil §3. Não infira pelo nome da branch padrão nem por `HEAD~1`: o `affected` calcula o conjunto errado e a PR abre contra a branch errada.
- **Hook sem teste:** o `pre-commit` pode rodar só lint e scan de segredo. Valide o afetado **antes** do commit, com os comandos do perfil §2 e dentro dos limites de máquina; workspace inteiro em paralelo pode esgotar a memória.
- **Stage com paths explícitos:** nunca `.env`, chaves ou relatórios de segurança.
- **Recurso compartilhado entre worktrees (perfil §2):** banco local e portas são de todos. Não rode reset de banco com outro worker do mesmo repositório ativo.
- **Schema (perfil §5):** com migration versionada, gere pelo comando do repositório, sem arquivo à mão nem timestamp inventado, e teste up e down. Com synchronize ativo, remover, renomear ou mudar tipo de coluna apaga dado no deploy: fica com o dono.
- **Segredo:** credencial de API ou de migration vai direto para variável do shell, sem eco, e nunca para log, item ou PR.
- **Multi-tenant (perfil §8):** toda query nova passa pelo escopo de tenant declarado lá; credencial de tenant não sai do backend.
- **Dependências (perfil §8):** sem política de auto-merge escrita, atualização automática passa pelo gate normal.
