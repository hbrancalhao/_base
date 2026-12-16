# Catálogo de skills dos bots

O catálogo reúne 106 skills. Cada bot recebe as que atendem à sua SOUL e aos seus pontos de entrada. O Assistant mantém todas. A [teia de consultas entre bots](bot-consultation/SKILL.md) está disponível para todos, e a [regra de hooks do Git](git-hooks/SKILL.md) vale para todos os bots e seus workers.

**Skill descreve habilidade; perfil descreve projeto.** Repositório, branches, ambientes, janelas, comandos e travas ficam no perfil do repositório atendido, `.agent/System/project_profile.md`, criado a partir do template `_base/.agent/System/project_profile.template.md`. Campo ausente não é permissão para merge, release, tag, migration, produção ou remoção. Para levantar o contexto de um repositório, use [este roteiro](dev-workflow/references/contexto-do-projeto.md).

A origem deste catálogo é `_base/bot-skills`. As mudanças vão do `_base` para os bots instalados, nunca o contrário: o que um bot aprende num projeto fica no perfil do projeto ou na memória do bot, e só melhoria genérica volta ao `_base`, por PR. O padrão técnico permanece em `_base/.agent/System` e `_base/DESIGN.md`. A pasta do catálogo fica na raiz do repositório, fora dos diretórios que os scripts de contexto distribuem aos aplicativos.

## Inventário por bot

Skills distribuídas por este catálogo, conforme `distribution.json`.

| Bot | Skills |
|---|---:|
| assistant | 106 |
| data-analytics | 55 |
| deploy-watch | 11 |
| mobile-release | 9 |
| pull-request-review | 16 |
| security | 14 |
| tasker | 14 |
| workspace-cleanup | 8 |
| triagem | 10 |
| qa | 7 |

### data-analytics

Cobre o ciclo de dados de aplicativos, análise e finanças: do inventário do modelo de dados à especificação de dashboard e ao impacto de release.

[3-statement-model](3-statement-model/SKILL.md), [accrual-schedule](accrual-schedule/SKILL.md), [analysis-assumptions-log](analysis-assumptions-log/SKILL.md), [analysis-documentation](analysis-documentation/SKILL.md), [analysis-planning](analysis-planning/SKILL.md), [analysis-qa-checklist](analysis-qa-checklist/SKILL.md), [analytical-pitfalls](analytical-pitfalls/SKILL.md), [analytics-router](analytics-router/SKILL.md), [app-data-insights](app-data-insights/SKILL.md), [audit-xls](audit-xls/SKILL.md), [bot-consultation](bot-consultation/SKILL.md), [break-trace](break-trace/SKILL.md), [build-dashboard](build-dashboard/SKILL.md), [business-intelligence](business-intelligence/SKILL.md), [business-metrics-calculator](business-metrics-calculator/SKILL.md), [causal-inference](causal-inference/SKILL.md), [clean-data-xls](clean-data-xls/SKILL.md), [cohort-analysis](cohort-analysis/SKILL.md), [comps-analysis](comps-analysis/SKILL.md), [dashboard-specification](dashboard-specification/SKILL.md), [data-analyst](data-analyst/SKILL.md), [data-catalog-entry](data-catalog-entry/SKILL.md), [data-quality-audit](data-quality-audit/SKILL.md), [data-scientist](data-scientist/SKILL.md), [data-storytelling](data-storytelling/SKILL.md), [data-visualization](data-visualization/SKILL.md), [dcf-model](dcf-model/SKILL.md), [executive-summary-generator](executive-summary-generator/SKILL.md), [explore-data](explore-data/SKILL.md), [finance-data-analyst](finance-data-analyst/SKILL.md), [funnel-analysis](funnel-analysis/SKILL.md), [git-hooks](git-hooks/SKILL.md), [gl-recon](gl-recon/SKILL.md), [impact-quantification](impact-quantification/SKILL.md), [methodology-explainer](methodology-explainer/SKILL.md), [metric-design](metric-design/SKILL.md), [metric-reconciliation](metric-reconciliation/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [query-validation](query-validation/SKILL.md), [release-impact](release-impact/SKILL.md), [returns-analysis](returns-analysis/SKILL.md), [roll-forward](roll-forward/SKILL.md), [root-cause-investigation](root-cause-investigation/SKILL.md), [schema-mapper](schema-mapper/SKILL.md), [segmentation-analysis](segmentation-analysis/SKILL.md), [semantic-model-builder](semantic-model-builder/SKILL.md), [sql-queries](sql-queries/SKILL.md), [stakeholder-requirements-gathering](stakeholder-requirements-gathering/SKILL.md), [statistical-analyst](statistical-analyst/SKILL.md), [survey-analyzer](survey-analyzer/SKILL.md), [time-series-analysis](time-series-analysis/SKILL.md), [unit-economics](unit-economics/SKILL.md), [validate-data](validate-data/SKILL.md), [variance-commentary](variance-commentary/SKILL.md), [write-query](write-query/SKILL.md).

### deploy-watch

Parte de deploy-monitoring para correlação por SHA, releitura e separação entre erro novo e crônico. production-runbooks classifica incidentes e confere o procedimento de migration. O que o bot pode fazer em cada ambiente vem do perfil.

[bot-consultation](bot-consultation/SKILL.md), [bot-pipeline-contracts](bot-pipeline-contracts/SKILL.md), [deploy-monitoring](deploy-monitoring/SKILL.md), [git-hooks](git-hooks/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [pipeline-idempotency](pipeline-idempotency/SKILL.md), [production-runbooks](production-runbooks/SKILL.md), [railway-logs](railway-logs/SKILL.md), [self-learning](self-learning/SKILL.md), [stage-registry](stage-registry/SKILL.md).

### mobile-release

Contratos e idempotência para releases mobile. mobile-release-flow vincula tag, pré-requisitos do app e consentimento de cada etapa. A skill de implementação React Native fica com o revisor.

[bot-consultation](bot-consultation/SKILL.md), [bot-pipeline-contracts](bot-pipeline-contracts/SKILL.md), [git-hooks](git-hooks/SKILL.md), [mobile-release-flow](mobile-release-flow/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [pipeline-idempotency](pipeline-idempotency/SKILL.md), [self-learning](self-learning/SKILL.md), [stage-registry](stage-registry/SKILL.md).

### pull-request-review

Gate incremental, checklist de PR e critérios arquiteturais por stack. Revisões de PR usam o formato da própria checklist.

[architecture-nx-ddd](architecture-nx-ddd/SKILL.md), [architecture-wisdom](architecture-wisdom/SKILL.md), [backend-nestjs](backend-nestjs/SKILL.md), [bot-consultation](bot-consultation/SKILL.md), [bot-pipeline-contracts](bot-pipeline-contracts/SKILL.md), [dev-practices](dev-practices/SKILL.md), [frontend-angular](frontend-angular/SKILL.md), [git-hooks](git-hooks/SKILL.md), [mobile-react-native](mobile-react-native/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [pipeline-idempotency](pipeline-idempotency/SKILL.md), [pr-review-checklist](pr-review-checklist/SKILL.md), [risk-gate-review](risk-gate-review/SKILL.md), [self-learning](self-learning/SKILL.md), [stage-registry](stage-registry/SKILL.md).

### security

Triagem defensiva, vulnerabilidades, revisão de agentes, controles de pagamento, privacidade e resposta a incidentes. Consulta os guias técnicos do repositório no contexto do diff.

[agent-security](agent-security/SKILL.md), [bot-consultation](bot-consultation/SKILL.md), [bot-pipeline-contracts](bot-pipeline-contracts/SKILL.md), [business-logic-payments](business-logic-payments/SKILL.md), [git-hooks](git-hooks/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [pipeline-idempotency](pipeline-idempotency/SKILL.md), [privacy-lgpd](privacy-lgpd/SKILL.md), [security-guardian](security-guardian/SKILL.md), [security-incident-response](security-incident-response/SKILL.md), [self-learning](self-learning/SKILL.md), [stage-registry](stage-registry/SKILL.md), [vuln-prioritization](vuln-prioritization/SKILL.md).

### tasker

Fila, gate, seleção de agentes e status. Os workers de implementação carregam os padrões do repositório.

[agent-roster](agent-roster/SKILL.md), [auto-pipeline](auto-pipeline/SKILL.md), [bot-consultation](bot-consultation/SKILL.md), [bot-pipeline-contracts](bot-pipeline-contracts/SKILL.md), [dev-workflow](dev-workflow/SKILL.md), [git-hooks](git-hooks/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [pipeline-idempotency](pipeline-idempotency/SKILL.md), [release-gate](release-gate/SKILL.md), [repo-guardrails](repo-guardrails/SKILL.md), [self-learning](self-learning/SKILL.md), [stage-registry](stage-registry/SKILL.md), [status-board](status-board/SKILL.md).

### workspace-cleanup

Higiene, idempotência e registro. A habilidade de limpeza reúne as verificações de PR, worker e item ativo.

[bot-consultation](bot-consultation/SKILL.md), [git-hooks](git-hooks/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [pipeline-idempotency](pipeline-idempotency/SKILL.md), [self-learning](self-learning/SKILL.md), [stage-registry](stage-registry/SKILL.md), [workspace-hygiene](workspace-hygiene/SKILL.md).

### triagem

Classifica, deduplica e libera issues para o Tasker. Escreve só labels `triage:*`, um comentário de critérios e issues vindas de Incidente, Achado, Insight, Falha QA ou Pedido do dono.

[bot-consultation](bot-consultation/SKILL.md), [bot-pipeline-contracts](bot-pipeline-contracts/SKILL.md), [git-hooks](git-hooks/SKILL.md), [issue-triage](issue-triage/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [pipeline-idempotency](pipeline-idempotency/SKILL.md), [repo-guardrails](repo-guardrails/SKILL.md), [self-learning](self-learning/SKILL.md), [stage-registry](stage-registry/SKILL.md).

### qa

Smoke da base integrada no ambiente de teste antes da release, com veredito vinculado ao SHA. A pasta do bot também traz skills próprias de e2e (Playwright, evidência de PR e smoke de build mobile), que não passam por este catálogo.

[bot-consultation](bot-consultation/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [qa-smoke](qa-smoke/SKILL.md), [repo-guardrails](repo-guardrails/SKILL.md), [self-learning](self-learning/SKILL.md), [stage-registry](stage-registry/SKILL.md).

### Só no Assistant

Ficam no catálogo, sem distribuição ativa. Proponha a inclusão num bot quando a SOUL dele passar a precisar.

[ab-test-analysis](ab-test-analysis/SKILL.md), [analysis-retrospective](analysis-retrospective/SKILL.md), [analytics-engineer](analytics-engineer/SKILL.md), [analyze](analyze/SKILL.md), [context-packager](context-packager/SKILL.md), [create-viz](create-viz/SKILL.md), [data-context-extractor](data-context-extractor/SKILL.md), [data-narrative-builder](data-narrative-builder/SKILL.md), [design-prototypes](design-prototypes/SKILL.md), [insight-synthesis](insight-synthesis/SKILL.md), [ml-ops-engineer](ml-ops-engineer/SKILL.md), [owner-dispatch](owner-dispatch/SKILL.md), [peer-review-template](peer-review-template/SKILL.md), [programmatic-eda](programmatic-eda/SKILL.md), [review-and-reports](review-and-reports/SKILL.md), [sql-to-business-logic](sql-to-business-logic/SKILL.md), [statistical-analysis](statistical-analysis/SKILL.md), [technical-to-business-translator](technical-to-business-translator/SKILL.md), [visualization-builder](visualization-builder/SKILL.md).

## Skills do fluxo entre bots

| Skill | Habilidade |
|---|---|
| [owner-dispatch](owner-dispatch/SKILL.md) | Roteia o pedido do dono ao bot da etapa, com o tier do worker na linha `Tier:`. É só do Assistant. |
| [issue-triage](issue-triage/SKILL.md) | Classifica, deduplica e prepara issues com critério de aceite verificável. |
| [auto-pipeline](auto-pipeline/SKILL.md) | Conduz a issue pronta até a PR e reage a veredito, evento e rodada. |
| [release-gate](release-gate/SKILL.md) | Aplica o gate no SHA atual, o merge, a release e a tag beta. Quem aplica é o Tasker, ou o Release manager quando esse bot existir. |
| [qa-smoke](qa-smoke/SKILL.md) | Roda o smoke da base integrada e dá o veredito no SHA testado. |
| [deploy-monitoring](deploy-monitoring/SKILL.md) | Acompanha o deploy por revisão, ambiente e serviço, em produção e pré-produção. |
| [production-runbooks](production-runbooks/SKILL.md) | Classifica incidentes de produção e confere o procedimento de migration após o deploy. |
| [release-impact](release-impact/SKILL.md) | Compara métricas antes e depois de uma release e aponta regressões. |
| [mobile-release-flow](mobile-release-flow/SKILL.md) | Leva a tag beta ao build, aos testers e, com o OK do dono, às lojas. |
| [repo-guardrails](repo-guardrails/SKILL.md) | Localiza e confere as travas do repositório antes de agir. |
| [stage-registry](stage-registry/SKILL.md) | Grava e lê a etapa de cada trabalho no registro compartilhado. |
| [bot-pipeline-contracts](bot-pipeline-contracts/SKILL.md) | Define as mensagens e responsabilidades entre os bots. |

Regra que cita Triagem, QA ou Release manager vale só se o bot existir (`orca bot list`). Sem ele, siga a alternativa descrita na própria skill.

## Proveniência e manutenção

Os pacotes de dados mantêm as licenças da fonte e os recursos associados. Os manifests foram normalizados para descoberta e os guias longos foram divididos em referências por etapa. Campos originais de invocação do Claude foram preservados.

- MIT de Nimrod Fisher, `data-analytics-skills` em `9449d36`. [Licença](LICENSE-data-analytics-skills)
- MIT com Commons Clause de Borghei, `Claude-Skills/data-analytics` em `8af464d`. [Licença](LICENSE-borghei-claude-skills)
- Apache 2.0 da Anthropic, `knowledge-work-plugins/data` em `93a4bd1` e `financial-services` em `18162e3`. [Dados](LICENSE-anthropic-knowledge-work-data) · [Finanças](LICENSE-anthropic-financial-services)
- Diretrizes de autoria, referências sob demanda e cenários representativos. [Skill Creator da Anthropic em b9e19e6](https://github.com/anthropics/skills/blob/b9e19e6f44773509fbdd7001d77ff41a49a486c1/skills/skill-creator/SKILL.md) · [Agent Skills](https://agentskills.io/specification)

A matriz `distribution.json` define a distribuição (`bots`), o inventário de origem (`original`) e os arquivos compartilhados. Ao mudar uma skill, atualize na mesma mudança as cópias dos bots que a recebem, em `.agent/System/bots/<bot>/skills`, e confira a igualdade com `diff -r`.

Antes de aceitar uma skill nova ou alterada, confira que ela serve a qualquer repositório. Nome de projeto, branch, horário, URL, id de issue ou comando fixo vai para o perfil.
