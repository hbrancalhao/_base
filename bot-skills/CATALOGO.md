# Catálogo de skills dos bots

Distribuição verificada em 2026-12-05, depois da reestruturação dos bots (Triagem, QA e registro de etapas). Cada bot recebe as skills que atendem à sua SOUL e aos pontos de entrada vigentes. A coluna Antes corresponde ao inventário da migração de 2026-12-04.

O catálogo atual reúne 105 skills. Em 2026-12-06 o Fiscou (`hbrancalhao/contabil`) entrou no fluxo: Triagem, Tasker, Security, Deploy watch (staging), QA (sob pedido) e Data Analytics passam a cobri-lo; veja a seção "Inclusão do Fiscou". A [regra de hooks do Git](git-hooks/SKILL.md) vale para os onze bots e seus workers. A [teia de consultas entre bots](bot-consultation/SKILL.md) está disponível nos onze bots.

O conteúdo de `Assistant/skills` é espelhado em `_base/bot-skills`. O padrão técnico permanece em `_base/.agent/System` e `_base/DESIGN.md`. Consulte [as referências por repositório](dev-workflow/references/projetos.md) para aplicar as exceções do projeto na revisão correta. A pasta do catálogo fica na raiz do repositório, fora dos diretórios que os scripts de contexto distribuem aos aplicativos.

## Inventário por bot

| Bot | Antes (2026-12-05, manhã) | Ativas | Removidas do bot |
|---|---:|---:|---:|
| Assistant | 99 | 105 | 0 |
| data-analytics | 54 | 55 | 16 |
| deploy-watch | 9 | 10 | 3 |
| mobile-release | 7 | 8 | 1 |
| pull-request-review | 15 | 16 | 1 |
| security | 13 | 14 | 6 |
| tasker | 11 | 14 | 9 |
| triagem | 0 | 9 | 0 |
| qa | 0 | 7 | 0 |
| treinador | 4 | 4 | 0 |
| workspace-cleanup | 6 | 7 | 1 |

### data-analytics

Mantém o workflow de dados de aplicativos, análise e finanças. Centraliza variantes redundantes e especialidades de infraestrutura.

**Ativas** · [3-statement-model](3-statement-model/SKILL.md), [accrual-schedule](accrual-schedule/SKILL.md), [analysis-assumptions-log](analysis-assumptions-log/SKILL.md), [analysis-documentation](analysis-documentation/SKILL.md), [analysis-planning](analysis-planning/SKILL.md), [analysis-qa-checklist](analysis-qa-checklist/SKILL.md), [analytical-pitfalls](analytical-pitfalls/SKILL.md), [analytics-router](analytics-router/SKILL.md), [app-data-insights](app-data-insights/SKILL.md), [audit-xls](audit-xls/SKILL.md), [bot-consultation](bot-consultation/SKILL.md), [break-trace](break-trace/SKILL.md), [build-dashboard](build-dashboard/SKILL.md), [business-intelligence](business-intelligence/SKILL.md), [business-metrics-calculator](business-metrics-calculator/SKILL.md), [causal-inference](causal-inference/SKILL.md), [clean-data-xls](clean-data-xls/SKILL.md), [cohort-analysis](cohort-analysis/SKILL.md), [comps-analysis](comps-analysis/SKILL.md), [dashboard-specification](dashboard-specification/SKILL.md), [data-analyst](data-analyst/SKILL.md), [data-catalog-entry](data-catalog-entry/SKILL.md), [data-quality-audit](data-quality-audit/SKILL.md), [data-scientist](data-scientist/SKILL.md), [data-storytelling](data-storytelling/SKILL.md), [data-visualization](data-visualization/SKILL.md), [dcf-model](dcf-model/SKILL.md), [executive-summary-generator](executive-summary-generator/SKILL.md), [explore-data](explore-data/SKILL.md), [finance-data-analyst](finance-data-analyst/SKILL.md), [funnel-analysis](funnel-analysis/SKILL.md), [git-hooks](git-hooks/SKILL.md), [gl-recon](gl-recon/SKILL.md), [impact-quantification](impact-quantification/SKILL.md), [methodology-explainer](methodology-explainer/SKILL.md), [metric-design](metric-design/SKILL.md), [metric-reconciliation](metric-reconciliation/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [query-validation](query-validation/SKILL.md), [release-impact](release-impact/SKILL.md), [returns-analysis](returns-analysis/SKILL.md), [roll-forward](roll-forward/SKILL.md), [root-cause-investigation](root-cause-investigation/SKILL.md), [schema-mapper](schema-mapper/SKILL.md), [segmentation-analysis](segmentation-analysis/SKILL.md), [semantic-model-builder](semantic-model-builder/SKILL.md), [sql-queries](sql-queries/SKILL.md), [stakeholder-requirements-gathering](stakeholder-requirements-gathering/SKILL.md), [statistical-analyst](statistical-analyst/SKILL.md), [survey-analyzer](survey-analyzer/SKILL.md), [time-series-analysis](time-series-analysis/SKILL.md), [unit-economics](unit-economics/SKILL.md), [validate-data](validate-data/SKILL.md), [variance-commentary](variance-commentary/SKILL.md), [write-query](write-query/SKILL.md).

**No catálogo central** · [ab-test-analysis](ab-test-analysis/SKILL.md), [analysis-retrospective](analysis-retrospective/SKILL.md), [analytics-engineer](analytics-engineer/SKILL.md), [analyze](analyze/SKILL.md), [context-packager](context-packager/SKILL.md), [create-viz](create-viz/SKILL.md), [data-context-extractor](data-context-extractor/SKILL.md), [data-narrative-builder](data-narrative-builder/SKILL.md), [insight-synthesis](insight-synthesis/SKILL.md), [ml-ops-engineer](ml-ops-engineer/SKILL.md), [peer-review-template](peer-review-template/SKILL.md), [programmatic-eda](programmatic-eda/SKILL.md), [sql-to-business-logic](sql-to-business-logic/SKILL.md), [statistical-analysis](statistical-analysis/SKILL.md), [technical-to-business-translator](technical-to-business-translator/SKILL.md), [visualization-builder](visualization-builder/SKILL.md).

### deploy-watch

Parte de deploy-monitoring para correlação por SHA, migrations autorizadas, releitura e triagem pós-deploy. Arquitetura de implementação e relatórios genéricos ficam no catálogo.

**Ativas** · [bot-consultation](bot-consultation/SKILL.md), [bot-pipeline-contracts](bot-pipeline-contracts/SKILL.md), [deploy-monitoring](deploy-monitoring/SKILL.md), [git-hooks](git-hooks/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [pipeline-idempotency](pipeline-idempotency/SKILL.md), [railway-logs](railway-logs/SKILL.md), [salvae-prod-runbooks](salvae-prod-runbooks/SKILL.md), [self-learning](self-learning/SKILL.md), [stage-registry](stage-registry/SKILL.md).

**No catálogo central** · [architecture-nx-ddd](architecture-nx-ddd/SKILL.md), [backend-nestjs](backend-nestjs/SKILL.md), [review-and-reports](review-and-reports/SKILL.md).

### mobile-release

Mantém contratos e idempotência para releases. mobile-release-flow vincula tag, pré-requisitos do produto e consentimento de cada etapa. A skill de implementação React Native fica com o revisor.

**Ativas** · [bot-consultation](bot-consultation/SKILL.md), [bot-pipeline-contracts](bot-pipeline-contracts/SKILL.md), [git-hooks](git-hooks/SKILL.md), [mobile-release-flow](mobile-release-flow/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [pipeline-idempotency](pipeline-idempotency/SKILL.md), [self-learning](self-learning/SKILL.md), [stage-registry](stage-registry/SKILL.md).

**No catálogo central** · [mobile-react-native](mobile-react-native/SKILL.md).

### pull-request-review

Mantém o gate incremental, o checklist de PR e os critérios arquiteturais por stack. Revisões de PR usam o formato da própria checklist.

**Ativas** · [architecture-nx-ddd](architecture-nx-ddd/SKILL.md), [architecture-wisdom](architecture-wisdom/SKILL.md), [backend-nestjs](backend-nestjs/SKILL.md), [bot-consultation](bot-consultation/SKILL.md), [bot-pipeline-contracts](bot-pipeline-contracts/SKILL.md), [dev-practices](dev-practices/SKILL.md), [frontend-angular](frontend-angular/SKILL.md), [git-hooks](git-hooks/SKILL.md), [mobile-react-native](mobile-react-native/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [pipeline-idempotency](pipeline-idempotency/SKILL.md), [pr-review-checklist](pr-review-checklist/SKILL.md), [risk-gate-review](risk-gate-review/SKILL.md), [self-learning](self-learning/SKILL.md), [stage-registry](stage-registry/SKILL.md).

**No catálogo central** · [review-and-reports](review-and-reports/SKILL.md).

### security

Mantém triagem defensiva, vulnerabilidades, revisão de agentes, controles de pagamentos, privacidade e resposta a incidentes. Consulta os guias técnicos do repositório no contexto do diff.

**Ativas** · [agent-security](agent-security/SKILL.md), [bot-consultation](bot-consultation/SKILL.md), [bot-pipeline-contracts](bot-pipeline-contracts/SKILL.md), [business-logic-payments](business-logic-payments/SKILL.md), [git-hooks](git-hooks/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [pipeline-idempotency](pipeline-idempotency/SKILL.md), [privacy-lgpd](privacy-lgpd/SKILL.md), [security-guardian](security-guardian/SKILL.md), [security-incident-response](security-incident-response/SKILL.md), [self-learning](self-learning/SKILL.md), [stage-registry](stage-registry/SKILL.md), [vuln-prioritization](vuln-prioritization/SKILL.md).

**No catálogo central** · [architecture-nx-ddd](architecture-nx-ddd/SKILL.md), [backend-nestjs](backend-nestjs/SKILL.md), [dev-practices](dev-practices/SKILL.md), [frontend-angular](frontend-angular/SKILL.md), [mobile-react-native](mobile-react-native/SKILL.md), [review-and-reports](review-and-reports/SKILL.md).

### tasker

Mantém as skills de fila, gate, seleção de agentes e status. Os workers de implementação carregam os padrões do repositório.

**Ativas** · [agent-roster](agent-roster/SKILL.md), [auto-pipeline](auto-pipeline/SKILL.md), [bot-consultation](bot-consultation/SKILL.md), [bot-pipeline-contracts](bot-pipeline-contracts/SKILL.md), [dev-workflow](dev-workflow/SKILL.md), [git-hooks](git-hooks/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [pipeline-idempotency](pipeline-idempotency/SKILL.md), [release-gate](release-gate/SKILL.md), [repo-guardrails](repo-guardrails/SKILL.md), [self-learning](self-learning/SKILL.md), [stage-registry](stage-registry/SKILL.md), [status-board](status-board/SKILL.md).

**No catálogo central** · [architecture-nx-ddd](architecture-nx-ddd/SKILL.md), [architecture-wisdom](architecture-wisdom/SKILL.md), [backend-nestjs](backend-nestjs/SKILL.md), [design-prototypes](design-prototypes/SKILL.md), [dev-practices](dev-practices/SKILL.md), [frontend-angular](frontend-angular/SKILL.md), [mobile-react-native](mobile-react-native/SKILL.md), [review-and-reports](review-and-reports/SKILL.md), [security-guardian](security-guardian/SKILL.md).

### triagem

Classifica, deduplica e libera issues para o Tasker; escreve só labels `triage:*`, um comentário de critérios e issues vindas de Incidente, Achado, Insight ou Falha QA.

**Ativas** · [bot-consultation](bot-consultation/SKILL.md), [bot-pipeline-contracts](bot-pipeline-contracts/SKILL.md), [git-hooks](git-hooks/SKILL.md), [issue-triage](issue-triage/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [pipeline-idempotency](pipeline-idempotency/SKILL.md), [repo-guardrails](repo-guardrails/SKILL.md), [self-learning](self-learning/SKILL.md), [stage-registry](stage-registry/SKILL.md).

### qa

Smoke do develop em homologação antes da release noturna; estreia só no salvae.

**Ativas** · [bot-consultation](bot-consultation/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [qa-smoke](qa-smoke/SKILL.md), [repo-guardrails](repo-guardrails/SKILL.md), [self-learning](self-learning/SKILL.md), [stage-registry](stage-registry/SKILL.md).

### treinador

Mantém comunicação e aprendizado. O procedimento Garmin permanece na SOUL e nas instruções de trabalho do bot.

**Ativas** · [bot-consultation](bot-consultation/SKILL.md), [git-hooks](git-hooks/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [self-learning](self-learning/SKILL.md).

### workspace-cleanup

Mantém higiene, idempotência e registro. A habilidade de limpeza já reúne as verificações de PR, worker e item ativo.

**Ativas** · [bot-consultation](bot-consultation/SKILL.md), [git-hooks](git-hooks/SKILL.md), [model-hierarchy](model-hierarchy/SKILL.md), [owner-profile](owner-profile/SKILL.md), [pipeline-idempotency](pipeline-idempotency/SKILL.md), [self-learning](self-learning/SKILL.md), [stage-registry](stage-registry/SKILL.md), [workspace-hygiene](workspace-hygiene/SKILL.md).

**No catálogo central** · [bot-pipeline-contracts](bot-pipeline-contracts/SKILL.md).

## Reestruturação de 2026-12-05

Autorizada pelo dono no plano [Reestruturação dos bots do Orca](https://claude.ai/artifact/D522LVzTXecSeKQkJKDPxa). Toda regra que cita Triagem, QA ou Release manager vale só se o bot existir (`orca bot list`); sem ele, vale a regra anterior.

- Skills novas: [stage-registry](stage-registry/SKILL.md) (registro de etapas em https://claude.ai/artifact/3bcEVpndkAxLwr5pGmNJe9), [repo-guardrails](repo-guardrails/SKILL.md), [release-gate](release-gate/SKILL.md) (gate, release e tag beta, aplicada pelo Tasker até existir o Release manager), [issue-triage](issue-triage/SKILL.md), [qa-smoke](qa-smoke/SKILL.md), [release-impact](release-impact/SKILL.md).
- Skills alteradas: auto-pipeline, bot-pipeline-contracts, status-board, risk-gate-review, deploy-monitoring, security-guardian, mobile-release-flow, workspace-hygiene, pipeline-idempotency, self-learning, dev-workflow.
- Bots criados em 2026-12-05: Triagem e QA, com as SOULs de `reports/souls/` e os pacotes acima.
- Release manager: adiado (decisão D2); o Tasker recebeu release-gate e repo-guardrails.

## Proveniência e manutenção

Os pacotes de dados mantêm as licenças da fonte e os recursos associados. Os manifests foram normalizados para descoberta e os guias longos foram divididos em referências por etapa. Campos originais de invocação do Claude foram preservados.

- MIT de Nimrod Fisher, `data-analytics-skills` em `9449d36`. [Licença](LICENSE-data-analytics-skills)
- MIT com Commons Clause de Borghei, `Claude-Skills/data-analytics` em `8af464d`. [Licença](LICENSE-borghei-claude-skills)
- Apache 2.0 da Anthropic, `knowledge-work-plugins/data` em `93a4bd1` e `financial-services` em `18162e3`. [Dados](LICENSE-anthropic-knowledge-work-data) · [Finanças](LICENSE-anthropic-financial-services)
- Diretrizes de autoria, referências sob demanda e cenários representativos. [Skill Creator da Anthropic em b9e19e6](https://github.com/anthropics/skills/blob/b9e19e6f44773509fbdd7001d77ff41a49a486c1/skills/skill-creator/SKILL.md) · [Agent Skills](https://agentskills.io/specification)

A matriz `distribution.json` indica a distribuição e o inventário durante a migração. O sincronizador do Assistant mostra a diferença por padrão e aplica com `--apply`. Use `--check` para validar a igualdade do espelho e das cópias distribuídas.

## Inclusão do Fiscou (2026-12-06)

Pedido do dono: incluir `hbrancalhao/contabil` (projeto Orca "Fiscou") na triagem e em todos os bots.

- Fatos do repo: trunk em `master`, deploy só no Railway `fiscou`/`staging` (dorme das 04:00 às 11:00 BRT), sem produção, `develop`, tags ou app mobile; schema por `DB_SYNCHRONIZE=true`; T1 `opus` com advisor `fable` (`MODELS.md`).
- 2026-12-06: a contabil#246 mudou a regra do repo. Agentes fazem stage, commit, push e PR em branch própria, validando só o afetado antes do commit; o caminho conservador (worker parando antes do commit, Security sem merge de Dependabot) saiu de auto-pipeline, release-gate, repo-guardrails, security-guardian, bot-pipeline-contracts e dev-workflow. O Security faz merge do Dependabot de revisão rápida só com `pr-review/verdict` = `success` no SHA.
- Skills alteradas: issue-triage, bot-pipeline-contracts, qa-smoke, auto-pipeline, release-gate, release-impact, repo-guardrails (seção nova), security-guardian, stage-registry (`fiscou-<n>`), status-board, deploy-monitoring (referência nova `references/fiscou.md`), architecture-nx-ddd (delta do Fiscou na matriz), architecture-wisdom, dev-workflow (`references/projetos.md`).
- SOULs alteradas: Triagem, Tasker, Security, Pull request review, Deploy watch, QA e Data Analytics. Mobile release e Workspace cleanup não mudam (sem app mobile; a limpeza já cobre `~/Development`).

## Despacho de pedidos do dono (2026-12-07)

A skill [owner-dispatch](owner-dispatch/SKILL.md) é só do Assistant, fica na home dele e não entra em `distribution.json`. Ela roteia pedidos do dono ao bot da etapa, com tier do worker na linha `Tier:`. O contrato `Pedido do dono <repo>` e a regra do tier estão em `bot-pipeline-contracts`; Triagem e Tasker têm a entrada correspondente na SOUL.
