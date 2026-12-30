---
description: Implementar task do .agent/Tasks com contexto completo
---

# Task — Implementação de UMA Spec

Você é o lead (Opus, advisor Fable): seleciona a spec, delega ao `implementer` (sonnet) e revisa o resultado. Para ≥ 2 specs, rode `/task` uma vez por spec. Hierarquia: `.agent/System/model_hierarchy.md`.

## Input

```
$ARGUMENTS
```

## Protocolo

### Fase 1: Selecionar a Task

1. Se $ARGUMENTS traz um WORK-xxxx, localize `SPEC_WORK_XXXX.md` em `.agent/Tasks/`
2. Senão, liste specs com `status: pending` e pergunte qual implementar
3. Sem spec disponível? Duas rotas:
   - Existe DEV_PRD aprovada → rode `/spec` primeiro
   - Task legada (TASK/BUG/PRD antigo sem spec) → use o arquivo da task como spec informal no passo seguinte (modo legado)

### Fase 2: Delegar ao Implementer

Spawne UM `implementer` (sonnet via frontmatter). Sem worktree — trabalho solo direto na branch. Antes do primeiro acionamento, `git status --porcelain -uno -- ':(top,exclude).claude/agent-memory' ':(top,exclude).agent/Tasks' ':(top,exclude).agent/Plans'` (mais `':(top,exclude)<arquivo>'` para task legada fora de `.agent/Tasks`) precisa sair vazio; se não sair (stage ocupado ou arquivo rastreado alterado), pare e pergunte, sem stash nem descarte. Também, sem exclusão: `git diff --cached --quiet` precisa ter sucesso e o `git status` não pode mostrar merge, rebase, cherry-pick ou revert em andamento; senão, pare e pergunte antes da primeira edição, sem mexer no stage. Numa sessão retomada, se o usuário confirmar que o que está solto é a implementação interrompida, siga sem exigir commit, entregue essas mudanças ao `implementer` como parte dela e passe tudo pelos gates. Não rastreado pode ficar, mas, se a spec precisa criar ou modificar um que já existe, pare e pergunte. Nos reenvios, o que está solto é do próprio `implementer`.

```
Task tool:
  subagent_type: implementer
  description: "Implement WORK-XXXX"
  prompt: |
    Implemente a spec abaixo end-to-end (implementacao → testes → validacao → commit).

    ## Spec
    [conteudo completo do SPEC_WORK_XXXX.md — ou da task legada]

    ## Base
    [base] = [valor resolvido: campo `base` da spec; no modo legado, a linha do tipo da task em "Base das PRs" do project_profile.md §3; vazia: pergunte]

    ## Finalizacao
    1. git fetch origin [base]; npx nx affected -t lint test --base=origin/[base] e
       npx nx affected -t build --base=origin/[base] --exclude=<excluidos> — tudo verde
       (<excluidos> = "Projetos fora do build afetado" do project_profile.md §2; sem --exclude se "nenhum" ou vazio)
       Rode também o comando de "Checagem de tipos (afetado)" do project_profile.md §2, se houver
    2. Commit convencional: feat|fix(scope): WORK-XXXX descricao
    3. Reporte: arquivos criados/modificados, resultado da validacao, hash do commit
```

Implementer falhou validação 2× → escale UM tier: re-spawne com `model: opus` + histórico do erro.

Implementer devolveu `BLOCKED on WORK-XXXX:` (`.claude/agents/implementer.md`, "Blocked Protocol") → leia o relato e siga pela causa que ele traz:

- Validação que continua falhando: conta como falha de validação e segue a regra de escalada acima (a spec volta para `status: pending` antes do reenvio).
- Spec com erro ou incompleta: corrija-a, volte-a para `status: pending` e reenvie com o relato; não conta como falha de validação.
- Falta decisão ou informação: pergunte ao usuário; com a resposta, volte a spec para `status: pending` e reenvie com ela; não conta como falha de validação.

Nos três casos, não rode os gates nem marque `done`.

### Fase 3: Gates

Compare sempre a tarefa inteira com a base remota, nunca `HEAD~1` (a tarefa pode ter vários commits): `git fetch origin [base]` e o range `origin/[base]...HEAD`.

1. `qa-runner` (haiku) roda em TODOS os casos, antes da revisão, contra `origin/[base]`:

```
Task tool:
  subagent_type: qa-runner
  description: "QA WORK-XXXX"
  prompt: |
    Run the affected pipeline against base origin/[base].
    Report failures per project. Do not fix anything.
```

2. Com QA verde, meça o diff: `git diff --shortstat origin/[base]...HEAD` (inserções + remoções). Revise contra `.agent/Prompts/_context/critical_rules.md`:

- Diff ≤ ~300 linhas → revisão inline sua (decisão do mantenedor)
- Diff maior → spawne `code-reviewer` (opus) com o range `origin/[base]...HEAD`

Falha de QA ou findings critical/high → devolva ao implementer (re-spawn com o relatório e os findings). Verde → prossiga.

### Fase 4: Fechamento

1. Atualize `SPEC_WORK_XXXX.md` → `status: done` (ou o status da task legada) e faça o commit dessa mudança só se a spec for versionada (`git check-ignore -q <spec>`: saída 0 = ignorada); se for ignorada, basta atualizar o arquivo. Nunca `git add -f`.
2. Resumo: arquivos, commit, QA, veredicto do review
3. Próxima task pendente? Ofereça continuar

## Regras

- NUNCA implemente inline — o implementer executa, você decide e revisa
- SEMPRE inclua a spec COMPLETA no prompt (o subagente não tem seu contexto)
- SEMPRE aplique os gates (QA e review) antes de marcar done
- Escalação de modelo só com falha registrada (2×), nunca preventiva
