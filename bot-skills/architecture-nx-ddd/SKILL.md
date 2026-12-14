---
name: architecture-nx-ddd
description: Aplique a arquitetura Nx e DDD do projeto. Use em revisão de boundaries, tags, DTOs, imports,
  novas libs e responsabilidades de domínio, acesso a dados e features.
---

# Arquitetura Nx e DDD

Leia os documentos do projeto sobre estrutura de libs e dependências. O padrão compartilhado está em `_base/.agent/System/{nx_architecture_rules,libs_architecture_pattern,interface-dto-architecture,barrel_best_practices}.md`. Confira os aliases e as regras Nx no projeto para verificar o comportamento real.

1. Identifique escopo, tipo de lib e fluxo da chamada antes de sugerir mudanças. Confira tags e dependências permitidas no grafo.
2. Preserve domínio e contratos independentes de framework. Coloque DTOs de fronteira e validação na camada apropriada. Verifique se serviços, repositórios e facades respeitam a matriz do projeto.
3. Prefira imports diretos e confira a API pública. Preserve o comportamento de chamadores e contratos serializados na migração.
4. Ao revisar, cite o arquivo e a dependência, a regra aplicável e a menor correção que preserva o fluxo.

Use a [matriz detalhada](references/dependency-matrix.md) ao conferir uma fronteira entre libs e [erros e reatividade](references/errors-reactive.md) ao investigar propagação de erro ou estado.
