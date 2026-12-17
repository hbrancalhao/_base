---
description: Launch Agent Teams to implement multiple SPEC files in parallel with independent teammates
---

# Task Team — Implementação Paralela com Agent Teams

Você é o lead (Opus, advisor Fable): monta o team, monitora, integra e revisa. Quem implementa são teammates `implementer` (sonnet), um por spec, em worktrees isolados. Gates finais: `qa-runner` (haiku) e `code-reviewer` (opus). Hierarquia: `.agent/System/model_hierarchy.md`.

> O team é implícito na sessão — NÃO existe TeamCreate/TeamDelete. Teammates são spawnados via Task/Agent tool com `name`, e coordenados pela task list compartilhada (TaskCreate/TaskList) + SendMessage.

## Input

```
$ARGUMENTS
```

## Protocolo

### Fase 1: Descoberta de Specs

1. Liste `SPEC_WORK_*.md` em `.agent/Tasks/` e leia o frontmatter de cada
2. Filtre `status: pending` (ou as specs passadas em $ARGUMENTS)
3. Se nenhuma pendente, sugira `/orchestrate` + `/spec` primeiro

```markdown
## Specs Disponiveis

| #   | Spec              | Task      | Tipo        | Branch                 | Base    |
| --- | ----------------- | --------- | ----------- | ---------------------- | ------- |
| 1   | SPEC_WORK_1234.md | WORK-1234 | bug         | fix/WORK-1234-nome     | master  |
```

Pergunte: "Quais specs deseja implementar em paralelo? (todas / numeros / cancelar)"

**1 spec selecionada → use `/task`** (sem overhead de team). Team é para ≥ 2.

### Fase 2: Análise de Conflitos → Dependências

1. Leia cada spec selecionada por completo
2. Extraia "Arquivos a Criar" e "Arquivos a Modificar" e cruze os paths
3. Todas as specs do team têm o mesmo `base` (frontmatter)? Specs com `base` diferente NÃO cabem na mesma branch de sprint: rode um `/task-team` por base. Resolva `[base]` AGORA, antes de qualquer spawn: o campo `base` da spec ou, sem o campo, a linha do tipo da spec em "Base das PRs" do `project_profile.md` §3; linha vazia ou perfil ausente: pergunte ao usuário você mesmo (o teammate não pergunta)
4. Specs que tocam o mesmo arquivo NÃO saem do team — viram cadeia sequencial via `blockedBy` (o implementer espera bloqueadores no startup):

```markdown
## Conflitos → Dependências

| Arquivo                       | Specs                          | Resolução                    |
| ----------------------------- | ------------------------------ | ---------------------------- |
| `libs/shared/data-access/...` | SPEC_WORK_1234, SPEC_WORK_1235 | 1235 blockedBy 1234          |
```

### Fase 3: Criar Tasks na Task List (ANTES de spawnar)

Para cada spec, crie uma task compartilhada com a spec COMPLETA (teammates não herdam o contexto do lead):

```
TaskCreate:
  subject: "WORK-XXXX: [titulo da spec]"
  description: |
    Implemente a spec abaixo seguindo TODAS as instrucoes.

    ## Context pack — leia em UM batch antes de qualquer coisa
    .agent/Prompts/_context/tech_stack.md
    .agent/Prompts/_context/critical_rules.md
    .agent/Prompts/_context/doc_references.md (demais docs: just-in-time)

    ## Spec Completa
    [conteudo completo do SPEC_WORK_XXXX.md]

    ## Base
    [base] = <branch literal, resolvida pelo lead na Fase 2>. O teammate não decide nem pergunta a base: base ausente ou inválida → task blocked + SendMessage ao lead

    ## Ponto de partida (antes do primeiro edit)
    A worktree do teammate nasce da branch padrão do repositório, não de [base]. Alinhe sem reset (ela ainda não tem commit nem alteração). O lead escreve aqui os nomes literais:
    1. git fetch origin [base]
    2. git switch --no-track -c <branch desta tentativa> <partida>
       1ª tentativa: <branch desta tentativa> = campo `branch` da spec e <partida> = origin/[base]
    3. Com blockedBy, quando a task bloqueadora estiver completed, releia a SUA task (TaskGet): o lead só acrescenta ali a branch e o SHA dela depois que ela completa, e a descrição que você leu no startup não os tem. Sem branch e SHA, não edite nada: task blocked + SendMessage ao lead. Com eles: git merge --no-edit <branch da spec bloqueadora> e, logo depois, git merge-base --is-ancestor <SHA relatado pela bloqueadora> HEAD (o lead escreve a branch e o SHA aqui). Saída diferente de 0 = o merge não trouxe o código dela ("Already up to date." sai com 0 quando o nome é o da tentativa anterior, já ancestral, ou o commit dela ainda não existe): task blocked + SendMessage ao lead. Sem o merge a sua worktree não vê o código dela e o merge da sprint dá CONFLICT
    4. Só no re-spawn: o lead escreve aqui o caminho da worktree da tentativa anterior. Leia o que ela deixou sem commit (git -C <caminho> diff e git -C <caminho> ls-files --others --exclude-standard; se o isolamento de worktree recusar o git -C, leia os arquivos direto pelo caminho), reaproveite o que servir e NUNCA edite nem remova essa worktree
    Nunca git reset --hard

    ## Finalizacao
    1. git fetch origin [base]; npx nx affected -t lint test --base=origin/[base] e
       npx nx affected -t build --base=origin/[base] --exclude=<excluidos> — tudo verde
       (<excluidos> = "Projetos fora do build afetado" do project_profile.md §2; sem --exclude se "nenhum" ou vazio)
    2. Commit convencional: git add [arquivos] && git commit -m "feat(scope): WORK-XXXX descricao"
    3. TaskUpdate → completed; relate a branch, o SHA do commit e o resultado da validação ao lead. NÃO marque `status: done` na spec: o lead marca depois dos gates (qa-runner e code-reviewer)
  activeForm: "Implementing WORK-XXXX"
```

Wire as dependências da Fase 2:

```
TaskUpdate:
  taskId: "[task dependente]"
  addBlockedBy: ["[task prerequisito]"]
```

### Fase 4: Spawnar Teammates (paralelo, uma mensagem)

Um `implementer` por spec. O protocolo completo já está no agent definition — o prompt só aponta a task:

```
Task/Agent tool:
  subagent_type: implementer
  name: "dev-WORK-XXXX"
  isolation: worktree
  prompt: |
    Voce e o teammate "dev-WORK-XXXX". Sua unica missao: a task "WORK-XXXX" na task list compartilhada.
    Siga seu protocolo (startup → implementacao → testes → validacao → commit → completed).
    Bloqueio irrecuperavel → task blocked + SendMessage ao lead.
```

- `isolation: worktree` é OBRIGATÓRIO com ≥ 2 teammates (cada um commita na própria branch/worktree)
- NÃO passe `model` — vem do frontmatter do implementer (sonnet)
- A worktree do subagente parte da branch padrão do repositório ([documentação de worktrees](https://code.claude.com/docs/en/worktrees#choose-the-base-branch)), não de `[base]`: o alinhamento é o "Ponto de partida" da task, sem `reset --hard`

### Fase 5: Monitoramento

1. Apresente o team ao usuário (teammate × spec × status)
2. Acompanhe via TaskList; repasse mensagens entre teammates via SendMessage quando necessário
3. Teammate bloqueado → avalie: outro teammate resolve? Falta decisão humana? Re-spawn com contexto extra?
4. Implementer que falhar validação 2× → escale UM tier (sonnet→opus) re-spawnando com o histórico do erro. O re-spawn é uma worktree nova e a branch da spec segue aberta na anterior (o git recusa recriá-la):
   - branch: `<branch da spec>-r2` (`-r3`...); partida: a branch da tentativa anterior
   - o implementer só commita com tudo verde, então a tentativa que falhou 2× deixa essa branch igual a `origin/[base]` e o trabalho SEM commit na worktree dela: escreva na task da `-r2` o caminho dessa worktree (passo 4 do "Ponto de partida"). A `-rN` herda só o que a anterior commitou
   - com a branch de sprint já existente (Fases 6 e 7), a partida é ela; no conflito de lógica da Fase 6, a branch da tentativa que ficou de fora não está na sprint: o "Ponto de partida" da `-r2` acrescenta `git merge --no-edit <branch da tentativa anterior>` para o implementer resolver o conflito
   - se a bloqueadora foi re-spawnada, escreva o nome com sufixo no merge da dependente
5. Quando uma bloqueadora ficar `completed`, atualize (TaskUpdate) a task da dependente com a branch e o SHA que ela relatou, para o passo 3 do "Ponto de partida"

### Fase 6: Integração (worktrees → branch de sprint)

Quando todas as tasks estiverem `completed`. O lead NUNCA mescla na base: as branches dos worktrees entram numa branch de sprint, e a base só recebe o resultado pela PR (`/pr`).

1. `git fetch origin [base]`; crie a branch de sprint a partir da ref remota (`<type>` é o das regras de branch de `.agent/SOPs/git_commit_instructions.md`, o predominante entre as specs: `feat`, `fix`, `refactor`...): `git switch --no-track -c <type>/sprint-WORK-XXXX-WORK-YYYY origin/[base]` (nunca da base local, que pode estar atrasada; `--no-track` evita que um `git push` puro vá para a base)
2. Liste as worktrees e suas branches: `git worktree list` (e o relato de cada teammate); de cada spec entra só a última tentativa (a `-rN` parte da branch da anterior e só herda o que ela commitou; o resto fica na worktree anterior)
3. Merge de cada uma NA BRANCH DE SPRINT, NA ORDEM das dependências da Fase 2
4. Conflito trivial (imports, barrel) → resolva você mesmo; conflito de lógica → devolva ao implementer da spec mais recente
5. QA agregado do sprint via `qa-runner` (haiku), contra `origin/[base]` (com a branch de sprint em `HEAD`, a comparação mostra só o que o sprint muda):

```
Task tool:
  subagent_type: qa-runner
  description: "Sprint QA"
  prompt: |
    Run the affected pipeline against base origin/[base].
    Report failures per project. Do not fix anything.
```

Falhas → devolva ao implementer responsável (re-spawn com o QA report), integre a correção na branch de sprint e repita o QA.

### Fase 7: Review Gate (opus)

Com QA verde, spawne `code-reviewer` sobre o diff agregado da branch de sprint:

```
Task tool:
  subagent_type: code-reviewer
  description: "Sprint review"
  prompt: |
    Review the aggregated sprint diff: git diff origin/[base]...HEAD
    Specs implemented: WORK-XXXX, WORK-YYYY
    Return verdict + findings by severity.
```

- `REQUEST_CHANGES` (critical/high) → reabra a task e re-spawne o implementer com os findings; integre a correção na branch de sprint
- `APPROVE` → na branch de sprint, marque `status: done` no frontmatter de cada spec integrada e aprovada e `status: blocked` nas que ficaram de fora, faça o commit dessa mudança só se a spec for versionada (`git check-ignore -q <spec>`: saída 0 = ignorada); se for ignorada, basta atualizar o arquivo. Nunca `git add -f`, e prossiga (o implementer grava `blocked` só na própria worktree; sem esse commit a spec segue `pending` na branch de sprint)

### Fase 8: Encerramento

1. SendMessage `shutdown_request` para cada teammate finalizado
2. Remova você mesmo as worktrees que sobraram, só depois de integradas e aprovadas, sem `--force`: `git worktree remove <caminho>` (recusa se houver alteração; se estiver travada, `git worktree unlock <caminho>` antes) e `git branch -d <branch>` (recusa se não integrada). Recusa = reporte ao usuário; nunca `--force` nem `-D`. O que não sair a limpeza periódica do Claude Code remove depois ([doc](https://code.claude.com/docs/en/worktrees#clean-up-subagent-and-background-session-worktrees)), exceto worktree com trabalho
3. Mostre ao usuário cada worktree que não foi removida (caminho e `git -C <caminho> status --short`), em especial a de uma tentativa que falhou, que guarda trabalho sem commit e que o `git worktree remove` sem `--force` recusa; decida com ele, sem apagar nada por conta própria
4. Confirme specs com `status: done` e apresente:

```markdown
## Sprint Concluido

| Spec              | Status  | Commit                     | QA | Review |
| ----------------- | ------- | -------------------------- | -- | ------ |
| SPEC_WORK_1234.md | done    | feat(scope): WORK-1234 ... | ✅ | ✅     |

### Proximos passos:
- Specs done: abra a PR da branch de sprint para a base (`/pr`); o lead não mescla na base
- Specs blocked: resolver bloqueio e re-executar /task-team
- Cleanup PRDs: /spec cleanup
```

## Regras Críticas

- SEMPRE crie as tasks na task list ANTES de spawnar teammates
- SEMPRE inclua a spec completa + context pack no description da task (teammates não têm o contexto do lead)
- SEMPRE `isolation: worktree` com ≥ 2 teammates
- SEMPRE spawne `subagent_type: implementer` sem override de model
- NUNCA pule os gates: qa-runner (haiku) → code-reviewer (opus) → só então o sprint está done
- NUNCA mescle na base: integre na branch de sprint criada de `origin/[base]`; QA e review comparam com `origin/[base]`, nunca a base com ela mesma
- NUNCA deixe conflito de arquivo sem `blockedBy` — paralelismo cego gera merge hell
- Monitore via TaskList — não assuma que está tudo funcionando
