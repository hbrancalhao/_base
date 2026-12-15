---
name: pipeline-idempotency
description: Evite trabalho duplicado no fluxo Orca quando evento, agendamento ou handoff se sobrepõem. Use
  imediatamente antes de criar worker, PR ou issue, mergear ou mexer em uma tag.
---

# Idempotência e dono único entre bots

Regra geral: **ler o estado atual antes de agir, e agir só se você for o dono da ação.** Evento, handoff e rodada agendada podem chegar duplicados ou em paralelo. O estado atual inclui o registro de etapas ([stage-registry](../stage-registry/SKILL.md)) quando disponível: se o documento da unidade de trabalho tiver outro `dono` e a etapa não for a que você recebe, não aja e avise o dono atual.

## 1. Pedido do dono num grupo
Pedido feito num grupo chega a todos os bots ao mesmo tempo, e mais de um pode iniciar worker para o mesmo arquivo. Para evitar:
- **Trabalho de código ou PR pedido num grupo é do Tasker**, salvo quando o dono nomeia outro bot. Os outros bots respondem com opinião, ou mandam handoff ao Tasker; não iniciam worker no repositório.
- Exceções, cada uma no seu domínio: Mobile release (bump, build, SOP de release mobile), Deploy watch (migrations e issues de erro de produção; com a Triagem existindo, só issue P0), Triagem (classificar, deduplicar e rotular issues), QA (teste em pré-produção), bot de segurança (PRs de segurança), Workspace cleanup (remover workspaces), cada bot nas próprias skills e SOUL.
- Antes de iniciar worker: `orca worktree ps --since 2h` e procure trabalho no mesmo arquivo/assunto em qualquer bot. Achou → não inicie; mande question ou handoff ao dono do trabalho.
- Se dois já estiverem rodando: quem começou depois para os seus (`orca orchestration worker-stop`) e avisa o outro.

## 2. Ler antes de escrever
| Ação | Confira antes | Já feito → |
|---|---|---|
| Merge | `gh pr view --json state,headRefOid` | `MERGED`: só registre |
| Tag beta | ref da tag aponta para o merge? | não mova de novo |
| Abrir PR | `gh pr list --head <branch>` e `--search` | use a existente |
| Iniciar worker | `orca bot work list`, `orca worktree ps` | mande ao worker vivo |
| Issue nova | busca de duplicata aberta | comente na existente (se autorizado) ou só registre |
| Release | PR de release aberta para a branch de produção? | atualize a existente |
| Item | `orca bot item show <n>` + `--expected-version` | releia e decida |
| Etapa no registro | documento da unidade (chaves em `stage-registry`): `dono` e `etapa` | não grave; avise o dono atual |

## 3. Dono de cada passo
Um passo, um dono (ver `bot-pipeline-contracts` se instalado, ou `SOUL.md` para o papel local). Execução `pr_merged` da Fila automática é dona da release e da tag beta; handoff sobre o mesmo merge só confere. Merge na base ou em produção só o Tasker (o Release manager, quando existir), salvo exceção escrita no perfil do projeto (`.agent/System/project_profile.md`, §3); bump de versão só o Mobile release; issue nova de produção só a Triagem quando ela existir (exceto P0 do Deploy watch).

## 4. Worker terminado antes do merge
Worker `working` → não faça merge: ele pode estar subindo uma correção, e o merge levaria o SHA antigo.

## 5. Merge de backmerge
Sempre `--merge`, nunca squash: o squash descarta o segundo pai, e o conflito volta na release seguinte.
