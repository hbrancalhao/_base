---
name: dev-practices
description: Aplique padrões de TypeScript e gates de qualidade do repositório ao implementar ou revisar um
  diff. Use para tipagem, imports, lint, testes, build e preparação de commit.
---

# TypeScript e validação do projeto

Consulte `.agent/System/base_rules.md`, `typescript_clean_code.md` e `barrel_best_practices.md` do projeto. Quando ausentes, use os equivalentes do `_base` para o padrão compartilhado.

- Preserve os contratos públicos e valide as entradas nas fronteiras. Use tipagem estrita, nomes descritivos, funções pequenas e imports diretos pelos aliases declarados.
- Confira limites de responsabilidade, número de parâmetros e instruções por função no guia de TypeScript. Trate erros com contexto suficiente para investigar e proteja os dados usados em log.
- Execute lint, testes e build dos alvos afetados antes do commit. Registre os comandos, o SHA e os resultados. Para a mensagem de commit, use `.agent/SOPs/git_commit_instructions.md`.
- Em review, cite a violação verificável e seu efeito. Consulte os guias de framework só quando o diff envolver aquela superfície.
