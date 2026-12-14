---
name: security-incident-response
description: Classifique sinais de exposição ou uso indevido e encaminhe contenção e recuperação ao responsável. Use para segredo vazado, dado pessoal exposto ou incidente de código, CI e dependências.
---

# Resposta defensiva a incidente

1. Separe indício, alcance comprovado e impacto desconhecido. Escale imediatamente ao dono se houver segredo possivelmente ativo ou dado pessoal exposto. Registre UTC, repo, SHA, caminho e linha, tipo de dado ou credencial, primeira revisão conhecida, ambientes afetados e fonte da evidência. Prefira metadados redigidos do scanner e preserve a evidência no item restrito. Nunca leia, teste ou copie o valor.
2. Encaminhe contenção conforme autoridade. Dono ou operador decide rotação, revogação, sessões, rollback, configuração, histórico, comunicação e intervenção em produção. Para investigação de produção, solicite apenas evidência autorizada e redigida ao responsável.
3. Se autorizada, corrija código por uma PR com regressão defensiva isolada e siga o [contrato com Tasker](../bot-pipeline-contracts/SKILL.md). Remoção do valor no HEAD e rotação são marcos distintos. Sem confirmação da rotação/revogação ou contenção pelo dono, mantenha a pendência no item.
4. Registre linha do tempo, severidade, evidência e confirmação da correção. Documente o aprendizado em ambiente autorizado e valide a regra defensiva com um valor sintético. Para dado pessoal, use [privacy-lgpd](../privacy-lgpd/SKILL.md). Para agentes, use [agent-security](../agent-security/SKILL.md).

Consulte os runbooks do repo e as [recomendações do NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final). Nenhuma etapa abre acesso a ambientes, permite validação ativa da exposição ou substitui a decisão do dono.
