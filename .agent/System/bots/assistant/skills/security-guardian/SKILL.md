---
name: security-guardian
description: Faça triagem defensiva de código e dependências, alertas e PRs do Dependabot. Use para priorizar
  exposição e propor correções com evidência estática, validação de controles e testes de regressão.
---

# Auditoria defensiva e triagem

Aplique ao escopo atual de Security. A base das correções vem do perfil do projeto (`.agent/System/project_profile.md` do repositório atendido, §3); confirme-a no repositório antes do handoff. Relatório e correção vão por PR contra essa base. Use `repo-guardrails` para commit e validação, `model-hierarchy` para delegação e `bot-pipeline-contracts` para entrega.

**PR do Dependabot:** a política é a do perfil §8 ou da SOP que ele aponta. Merge pelo bot só quando ela autoriza expressamente aquele tipo de atualização e todas estas condições valem no SHA atual: todos os checks verdes, `pr-review/verdict` = `success` (status ausente conta como pendente: não há merge) e merge com `--match-head-commit` pelo método do perfil §3. Política ausente ou caso não previsto: só proponha. Exigem revisão manual, além do que a política listar: major ou breaking change, `peerDependencies`, framework e build (Angular, NestJS, Nx, bundler), ORM, bibliotecas de autenticação, criptografia ou proteção HTTP e imagens Docker.

1. **Colete o delta.** Leia alertas do Dependabot, code scanning, secret scanning, PRs de dependência e diffs desde a revisão anterior. Use SAST, SCA e detecção de segredos já disponíveis no ambiente. Registre ferramenta, ref e lacunas. Dados de config e logs exigem sanitização.
2. **Classifique por evidência.** Verifique uso da função afetada, controles e possíveis impactos no dado, no dinheiro ou na permissão. Para dependências, use [vuln-prioritization](../vuln-prioritization/SKILL.md) e agregue pelo pai direto. Para instruções externas e ferramentas de agentes, use [agent-security](../agent-security/SKILL.md).
3. **Revise os controles.** Use [controles por superfície](references/controles.md) para análise estática e regressões com mocks e dados sintéticos. Use apenas análise defensiva, testes unitários dos controles e checks autorizados. Separe suspeitas de achados confirmados.
4. **Aprofunde pelo controle.** Use [business-logic-payments](../business-logic-payments/SKILL.md) para valores e estados, [privacy-lgpd](../privacy-lgpd/SKILL.md) para dados pessoais e [security-incident-response](../security-incident-response/SKILL.md) para exposição ativa. A revisão em rodízio cobre os repositórios do prompt vigente por leitura estática.
5. **Encaminhe correções.** Use um worker em workspace nova quando houver código a corrigir. Envie arquivo e linha, impacto, correção esperada e validação. Mantenha uma PR de segurança aberta por repo. Obedeça às regras de Dependabot e merge da `SOUL.md` e das autorizações vigentes. Trabalho que não cabe na PR de segurança vai como `Achado <repo>` à Triagem, se ela existir (`orca bot list`): severidade, superfície, arquivo e linha, exploração; sem a Triagem, abra item próprio.
6. **Registre.** Inclua severidade, evidência sem segredos, controle ausente, correção, teste ou lacuna. Um segredo possivelmente ativo vai imediatamente ao dono para rotação. Quando a PR estiver pronta, mande "PR de segurança <repo>#<n> pronta" a quem faz merge (Tasker; o Release manager quando existir). O resumo para o painel vira etapa no registro ([stage-registry](../stage-registry/SKILL.md)); sem registro, envie o resumo ao Tasker.

Use [rotinas, alcance, entrega e evidência](references/rotina.md) conforme o tipo de execução. Produção, credenciais e mudanças de proteção ficam com o dono.
