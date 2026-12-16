---
name: business-logic-payments
description: Revise controles de lógica de negócio sobre pagamentos, estornos, benefícios, estados e códigos de uso único por análise estática e testes unitários isolados.
---

# Controles de lógica de negócio

Use com [security-guardian](../security-guardian/SKILL.md). Trace o controller, guard, serviço, transação, restrição do schema e integração pela revisão selecionada. Priorize correção e evidência de controle.

- **Valor e identidade:** o servidor deriva preço, quantidade, identidade e tenant de fontes autorizadas. Valide unidades inteiras quando aplicável. Em integração de cartão, confira que dados de cartão ficam fora dos serviços, logs e fixtures do produto.
- **Estados e concorrência:** transições explícitas, chave de idempotência, atualização condicional ou transação com restrição verificável. Compare o invariante da entidade à migration efetiva. Confira efeitos externos e conciliação por meio de mocks.
- **Papel e posse:** restrinja aprovação, ajuste, resgate e estorno ao escopo e papel corretos. Separe solicitante e aprovador onde o domínio exigir. Confira que o guard decorado está efetivamente ligado.
- **Códigos e vínculo:** confira fonte aleatória, expiração, consumo único, limite de tentativas e verificação da identidade antes de vincular contas.
- **Regressão defensiva:** no fluxo que autorizar, use spec unitária isolada, fixtures sintéticas e provedor fake. Cubra efeito único, ausência de efeito indevido e caso permitido. Registre as lacunas sem invocar ambientes ou usar dados reais.

Comece no módulo da mudança e nas áreas críticas do perfil do projeto (`.agent/System/project_profile.md` do repositório atendido, §8). Quando parte da regra roda em API externa ou em outro repositório, registre o limite de evidência: o cliente não prova o controle do servidor. Benefício, resgate e pontuação seguem os mesmos controles de dinheiro. Revalide caminhos e responsabilidades no commit antes de concluir.
