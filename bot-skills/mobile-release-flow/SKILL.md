---
name: mobile-release-flow
description: Prepare e acompanhe beta e promoção de app móvel via handoff de tag. Use em plano de build, distribuição interna ou envio às lojas.
---

# Release de app móvel

Caminhos, versão, formatos de tag, comandos de build, identificadores, artefatos e canais vêm do perfil do projeto (`.agent/System/project_profile.md` do repositório atendido, §6). Campo vazio em tag, build ou envio: não execute e pergunte ao dono.

1. Confirme repositório, tag anotada, commit e roteiro de quem fez a release (Tasker; o Release manager quando existir) usando [bot-pipeline-contracts](../bot-pipeline-contracts/SKILL.md). Identifique checkout, script de versão, configs nativas e perfil Expo/EAS quando aplicável. Confira números de build já usados e artefatos existentes com [pipeline-idempotency](../pipeline-idempotency/SKILL.md).
2. Mostre ao dono o plano do primeiro build de cada beta, número e destino. Aguarde o OK antes de bump, build e envio. Mobile release executa seu roteiro sem delegação. Use o workspace e os pré-requisitos do repo para builds. Leitura de tag e planejamento podem ficar na sessão atual. Confirme perfil, numeração e destinos sem abrir ou expor credenciais.
3. Salve artefatos na pasta indicada no perfil §6 e registre no item o build, a etapa e o resultado. Confira a ação anterior antes de qualquer retry. Grave cada etapa (build gerado, enviado aos testers, precisa do OK do dono, falhou, publicada) no registro conforme [stage-registry](../stage-registry/SKILL.md). Mail ao Tasker só quando a etapa exige ação dele; sem registro disponível, avise-o das etapas para o Painel.
4. Promoção e envio às lojas exigem OK explícito do dono. A tag final segue o formato do perfil §6; nunca deduza o formato de outro projeto. Mobile release cuida da tag final e da retirada da beta na promoção autorizada. Em PR exclusivamente de versão/build, confira a exceção exata pelo diff e pelo contrato. Mudança extra volta ao gate exigido para a PR.
