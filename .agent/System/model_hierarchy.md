# Hierarquia de Modelos e Effort por Função

> Resumo operacional. **Fonte da verdade completa: `MODELS.md` na raiz do repo** —
> precedência, armadilhas, tabela por agente/skill e roteamento por comando.

| Tier | `model` | `effort` | Função | Onde |
|---|---|---|---|---|
| 1 | `fable` | `high` (gate: `xhigh`) | Planejar + aprovar | sessão lead, `orchestrator`, `prd-writer`, `code-reviewer` |
| 2 | `opus` | `xhigh` | Raciocínio profundo / adversarial | `bug-investigator`, `enhancement-analyst`, `pentester`, auditores AI-Guard |
| 3 | `sonnet` | `high` | Execução do que já foi decidido | `implementer`, `spec-writer` |
| 4 | `haiku` | — (não suporta) | Braçal mecânico | `qa-runner`, skills de toolchain/git/scaffold |

IDs completos (SDK/CI): `claude-fable-5`, `claude-opus-5`, `claude-sonnet-5`, `claude-haiku-4-5-20251001`.

## Regra de decisão

```
DECIDE estratégia ou APROVA qualidade?        → fable
Exige INVESTIGAÇÃO profunda / adversarial?    → opus  + xhigh
EXECUTA instrução já decidida (spec/padrão)?  → sonnet + high
É MECÂNICO (rodar, formatar, contar)?         → haiku
```

Na dúvida, o tier mais barato + gate no tier acima.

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
| Implementação concluída | Gate: `qa-runner` (T4) → `code-reviewer` (T1 `xhigh`) |
