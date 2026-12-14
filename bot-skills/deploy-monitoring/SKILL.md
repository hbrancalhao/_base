---
name: deploy-monitoring
description: Acompanhe um deploy publicado pelo provedor e valide o resultado por revisão, ambiente e serviço. Use em evento de produção ou de staging, releitura pós-deploy ou investigação de regressão.
---

# Acompanhamento pós-deploy

1. Leia a origem do evento e fixe repo, branch de destino, merge SHA e horário. Localize no provedor o ambiente e os deployments dos serviços afetados pelo SHA. Se a metadata só trouxer a mensagem, corrobore com outros dados. Se o vínculo ou o sucesso não forem comprovados, registre o resultado inconclusivo ou a falha observada.
2. Para Salvae, o fluxo autorizado cobre exclusivamente `salvae-org/salvae` em `main` e o ambiente `production` do Railway. Consulte [a sequência específica](references/salvae.md), as SOPs da revisão e [railway-logs](../railway-logs/SKILL.md).
   Cada repo tem a sua referência: salvae em [references/salvae.md](references/salvae.md) (produção); Fiscou em [references/fiscou.md](references/fiscou.md) (só staging, só relatório). A leitura parte do contexto disponível sem requerer checkout de código.
3. Comprove a cobertura das janelas. Compare taxa por hora por serviço, deployment e classe de erro. Alerte falha de deploy ou incidente primeiro. Para uma issue já autorizada, deduplique e remova dados pessoais e segredos. Relate lacunas de cobertura.
   - **Com a Triagem** (`orca bot list`): erro novo ou piorado vai como `orca orchestration send --to bot:Triagem --type handoff --subject "Incidente <repo>"`, com assinatura do erro, serviço, janela, contagem antes e depois e SHA do deploy, sem dados pessoais nem segredos. A Triagem deduplica e abre a issue.
   - **Exceção P0** (erro novo em pagamento, Pix ou login): abra a issue você mesmo, avise o dono no chat e mande o `Incidente` à Triagem com o número da issue.
   - **Sem a Triagem:** regra atual (deduplicar e abrir a issue autorizada).
   - Grave a etapa `deploy-ok` ou `incidente` conforme [stage-registry](../stage-registry/SKILL.md).
4. Releituras preservam a identidade do evento e as restrições do pedido. Ações de produção exigem autoridade específica do runbook e do dono. Rollback, revert, restart, mudanças de configuração, SQL e intervenção em dados ficam com o dono.

Use [salvae-prod-runbooks](../salvae-prod-runbooks/SKILL.md) para interpretar schema, Pix e incidentes. Em outro projeto ou provedor, use identidade, janelas e SOPs locais para o diagnóstico solicitado. As autorizações do Salvae são específicas do produto.
