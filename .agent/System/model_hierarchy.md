# Hierarquia de Modelos e Effort por Função

> Resumo operacional. **Fonte da verdade completa: `MODELS.md` na raiz do repo** —
> precedência, armadilhas, tabela por agente/skill e roteamento por comando.
>
> Fontes (2026-12-07): [effort](https://platform.claude.com/docs/en/build-with-claude/effort),
> [models overview](https://platform.claude.com/docs/en/models/overview).

| Tier | `model` | `effort` | Função | Onde |
|---|---|---|---|---|
| 1 | `opus` (+ advisor `fable`) | `high` | Decidir | sessão lead |
| 1 | `fable` | `high` | Planejar + sintetizar | `orchestrator`, `prd-writer` |
| 1-gate | `opus` | `xhigh` | Aprovar (gate final) | `code-reviewer` |
| 2 | `opus` | `xhigh` | Raciocínio profundo / adversarial | `bug-investigator`, `enhancement-analyst`, `pentester`, auditores AI-Guard |
| 2 | `opus` | `high` | Escrever a spec (decisão) | `spec-writer` |
| 3 | `sonnet` | `high` | Execução do que já foi decidido (subagente na sessão) | `implementer`, `coder`, `test-writer` |
| 3-ag | `gemini-4-neon-*` no Antigravity | no id (`low`/`medium`/`high`) | Mão de obra como worker Orca, depois da spec | ver [MODELS.md §6.1](../../MODELS.md#61-mão-de-obra-no-antigravity-worker-orca) |
| 4 | `haiku` | — (não declarado) | Braçal mecânico | `qa-runner`, skills de toolchain/git/scaffold |

IDs completos (SDK/CI): `claude-fable-5-2`, `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`.

**Advisor:** a sessão lead roda Opus 5.5 com `advisorModel: fable` (`.claude/settings.json`). O advisor não executa — é consultado antes de plano grande, quando um erro se repete e antes de encerrar tarefa longa. Fable é só planejamento e síntese do que outros subagentes coletaram (`orchestrator`, `prd-writer`, advisor); revisão nunca roda em Fable.

**Cota semanal do Fable:** com esgotamento explícito, repita a etapa de
`prd-writer` ou `orchestrator` com o mesmo agente, contexto e estado da tarefa,
usando `model: opus` e `effort: high` na chamada.
[Procedimento no MODELS.md](../../MODELS.md#22-cota-semanal-do-fable-no-planejamento).

## Regra de decisão

```
DECIDE na sessão lead?                        → opus + high (advisor fable)
PLANEJA ou SINTETIZA coleta de subagentes?    → fable + high
APROVA qualidade no gate final?               → opus + xhigh
Exige INVESTIGAÇÃO profunda / adversarial?    → opus  + xhigh
ESCREVE a spec?                               → opus + high
EXECUTA spec como worker Orca (braçal)?       → antigravity + gemini-4-neon-<low|medium|high>
EXECUTA instrução já decidida (subagente)?    → sonnet + high
É MECÂNICO (rodar, formatar, contar)?         → haiku (sem effort declarado)
```

Na dúvida, o tier mais barato + gate no tier acima. O Antigravity nunca planeja, especifica,
investiga nem aprova, e nunca roda `claude-*`.

O Haiku 5.5 aceita os cinco níveis de effort; o padrão do modelo é `medium`, mas neste repo vale o
`effortLevel: high` do projeto. Recomendação oficial: `medium` na maior parte, `low` para volume
simples, `high` para agentes longos e seguimento estrito de instruções.

## Como aplicar

1. **Agentes** (`.claude/agents/`): `model:` + `effort:` no frontmatter são a fonte. Spawne
   pelo `subagent_type` real — `general-purpose` + "leia o agent definition" descarta
   model, effort, tools, permissionMode e maxTurns.
2. **Skills** (`.claude/skills/`): também têm `model:` e `effort:` próprios. O override vale
   pelo **resto do turno** — downgrade (haiku/sonnet) só quando a skill é o turno inteiro;
   dentro de um fluxo, use o agente equivalente ou `context: fork` + `agent:`.
3. **Escalação**: falhou 2× → primeiro sobe `effort` no mesmo model; só depois sobe de tier.
   Registre o motivo.
4. **Sessão principal** é o lead (T1): orquestra, decide e revisa; não implementa nem roda
   pipeline inline quando existe agente para isso.

## Context pack (obrigatório em todo spawn)

```
Context pack — leia em UM batch antes de qualquer coisa:
.agent/Prompts/_context/tech_stack.md
.agent/Prompts/_context/critical_rules.md
.agent/Prompts/_context/doc_references.md   (demais docs: just-in-time)
```

## Ativação de team

| Situação | Ação |
|---|---|
| ≥ 2 unidades independentes | Team em paralelo + task list compartilhada (`/task-team`, `/orchestrate`, `/audit-report`) |
| Unidades com dependência | Mesmo team, wire com `blockedBy` |
| 1 unidade | 1 agente único do tier certo |
| Implementação concluída | Gate: `qa-runner` (T4) → `code-reviewer` (T1 `xhigh`); no `/task`, diff ≤ ~300 linhas é revisado pelo lead, com o `qa-runner` sempre |
