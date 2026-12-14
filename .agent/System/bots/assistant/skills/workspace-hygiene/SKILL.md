---
name: workspace-hygiene
description: Identifique workspaces Orca concluídas ou abandonadas e confira PRs, workers, alterações e commits
  pendentes. Use para triagem ou remoções escolhidas pelo dono.
---

# Higiene de workspaces

## Done or abandoned

Marque como concluída uma workspace cuja PR foi encerrada ou mergeada e que ficou sem trabalho novo. A ausência de atividade por pelo menos duas semanas sem PR aberta indica candidata a abandono. Avalie pastas sem Git pela atividade registrada.

## Before removing one, check

Confira `orca worktree ps`, worker ativo, terminal em uso, PR aberta, item `[auto]` aberto do Tasker e atividade posterior à PR. Verifique alterações staged, unstaged, arquivos untracked, commits sem push e stashes. Para workspace do Tasker, consulte também `orca bot work list --bot Tasker` e `orca bot item list --bot Tasker`. Leia o registro de etapas ([stage-registry](../stage-registry/SKILL.md)) quando disponível: workspace ligada a uma etapa aberta (em implementação, em review, corrigindo, pronta para merge, aguardando janela ou release) nunca entra na lista.

Preserve qualquer workspace com worker vivo, item ativo ou PR aberta. Em uma workspace já inativa, alterações locais e commits sem push exigem autorização explícita do dono para remover aquele trabalho.

## Report

Informe workspace, PR e motivo, além de qualquer trabalho local pendente. Remova apenas as workspaces selecionadas pelo dono, com `orca worktree rm`. Na verificação diária, inventarie repositórios locais até a profundidade definida pelo pedido. Leia branch, mudanças staged/unstaged/untracked, upstream, commits locais, branches já integradas, stashes, rebase, merge e detached HEAD. Consulte PRs se o GitHub estiver disponível. Liste apenas lacunas e riscos acionáveis. Preserve worktrees e repositórios sem alterar Git ou criar novas sessões.
