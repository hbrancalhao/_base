---
name: backend-nestjs
description: Implemente ou revise endpoints, casos de uso, DTOs, módulos, autorização e testes Jest em NestJS.
  Use para mudanças do backend em um monorepo Nx.
---

# Backend NestJS e Jest

Use `.agent/System/nestjs_reference.md`, `interface-dto-architecture.md` e `jest_reference.md` do projeto. Se ausentes, consulte os equivalentes do `_base`.

- Siga a chamada do controller pelo caso de uso até o repositório. Mantenha parsing e validação no limite HTTP e as invariantes na camada responsável.
- Confira o escopo de tenant, o contrato da resposta, o tratamento de erros e os efeitos persistidos. Examine registro de providers e exports ao alterar módulos ou injeção.
- Valide o caminho normal e as condições que mudam a resposta, a autorização ou a persistência. Use mocks nas fronteiras e um teste de integração quando a regressão depender de wiring ou do pipeline HTTP.
- Consulte [módulos, DTOs e exemplos de teste](references/padroes-e-testes.md) quando precisar de um exemplo específico.
