---
name: git-hooks
description: Aplique a regra de hooks antes de executar ou delegar operações Git, inclusive commit e push, e quando um hook falhar ou travar. Nunca use --no-verify.
---

# Hooks do Git

Nunca use a opção `--no-verify` em nenhuma operação Git. Ao delegar um commit ou push, inclua essa regra nas instruções do worker.

Se um hook falhar ou travar, corrija a causa e repita a operação com o hook ativo. Se não conseguir corrigir, interrompa a operação e relate o comando e o erro exato. Se o hook travou sem emitir erro, informe em que etapa ele parou. Nunca contorne o hook.
