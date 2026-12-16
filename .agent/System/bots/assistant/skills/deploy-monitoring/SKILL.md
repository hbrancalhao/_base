---
name: deploy-monitoring
description: Acompanhe um deploy publicado pelo provedor e valide o resultado por revisão, ambiente e serviço. Use em evento de produção ou de pré-produção, releitura pós-deploy ou investigação de regressão.
---

# Acompanhamento pós-deploy

1. Leia a origem do evento e fixe repo, branch de destino, merge SHA e horário. Localize no provedor o ambiente e os deployments dos serviços afetados pelo SHA. Se a metadata só trouxer a mensagem, corrobore com outros dados. Se o vínculo ou o sucesso não forem comprovados, registre o resultado inconclusivo ou a falha observada.
2. O fluxo autorizado cobre só o repositório, a branch e o ambiente que o perfil do projeto (`.agent/System/project_profile.md` do repositório atendido) nomeia nos §3 e §4. Escolha a sequência pelo ambiente que o merge publicou:
   - produção: [references/producao.md](references/producao.md);
   - ambiente não produtivo: [references/pre-producao.md](references/pre-producao.md) (só leitura e relatório).

   Ambiente fora do perfil ou campo vazio: só leitura, e pergunte ao dono antes de qualquer ação. Consulte também as SOPs da revisão e a skill de logs do provedor (no Railway, [railway-logs](../railway-logs/SKILL.md)). A leitura parte do contexto disponível sem requerer checkout de código.
3. Comprove a cobertura das janelas. Compare taxa por hora por serviço, deployment e classe de erro. Alerte falha de deploy ou incidente primeiro. Para uma issue já autorizada, deduplique e remova dados pessoais e segredos. Relate lacunas de cobertura.
   - **Com a Triagem** (`orca bot list`): erro novo ou piorado vai como `orca orchestration send --to bot:Triagem --type handoff --subject "Incidente <repo>"`, com assinatura do erro, serviço, janela, contagem antes e depois e SHA do deploy, sem dados pessoais nem segredos. A Triagem deduplica e abre a issue.
   - **Exceção P0** (erro novo em pagamento ou login, em produção): abra a issue você mesmo, avise o dono no chat e mande o `Incidente` à Triagem com o número da issue.
   - **Sem a Triagem:** deduplicar e abrir a issue autorizada. Vale só em produção.
   - Grave a etapa `deploy-ok` ou `incidente` conforme [stage-registry](../stage-registry/SKILL.md).
4. Releituras preservam a identidade do evento e as restrições do pedido. Ações de produção exigem autoridade específica do runbook e do dono. Rollback, revert, restart, mudanças de configuração, SQL e intervenção em dados ficam com o dono.

Use [production-runbooks](../production-runbooks/SKILL.md) para interpretar schema, pagamento e incidentes. Autorização vale só para o projeto cujo perfil a registra; nunca a leve de um repositório para outro.
