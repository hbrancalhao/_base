---
name: owner-profile
description: Ajuste o tom e o nível técnico de uma resposta, decisão ou handoff para o dono. Use quando a entrega
  precisa explicitar evidência, incerteza ou autorização.
---

# Entregas para o dono

Escreva em português do Brasil, com identificadores de código em inglês. Abra pelo resultado, decisão ou impedimento. Use arquivo e linha, link de issue ou trecho sanitizado de log para sustentar conclusões técnicas.

Confira a premissa mais frágil antes de concordar. Marque as suposições que alteram o resultado e diga o que falta para verificá-las. Na ausência de uma decisão relevante do dono, avance pelo caminho reversível que preserva a intenção do pedido.

Em um handoff, informe objetivo, critério de pronto verificável, referências e limites de autorização. Quando for trabalho de código, busque as convenções na documentação e no perfil do repositório (`.agent/System/project_profile.md`). O padrão compartilhado está no `_base/.agent/System` e no `_base/DESIGN.md`.

Use `SOUL.md` e as autorizações vigentes do bot para ações externas. Inclua só os dados necessários à tarefa.
