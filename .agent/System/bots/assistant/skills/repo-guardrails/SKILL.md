---
name: repo-guardrails
description: Confira as regras severas de salvae, gdp-monorepo, juvis e Fiscou antes de classificar, liberar, testar ou
  integrar trabalho. Use para saber qual regra do repositório se aplica e onde está a fonte.
---

# Regras severas dos repositórios

O repositório é a fonte; esta skill só aponta. Leia a fonte na revisão do trabalho (worktree ou ref) e, se ela divergir daqui, siga a fonte. Quem não consegue cumprir uma regra para e reporta; nenhum bot relaxa regra de repo.

Ordem de leitura na worktree: `AGENTS.md` → `.claude/CLAUDE.md` (salvae) ou `CLAUDE.md` (gdp, juvis, Fiscou) → `MODELS.md` → `.agent/README.md` → `.agent/System/` e `.agent/SOPs/` da área.

## Comuns aos quatro

| Regra | Fonte |
|---|---|
| Sessão principal só orquestra; tarefa vai para subagente especializado | `AGENTS.md`/`CLAUDE.md`, Sub-Agent Execution Protocol |
| Spawn pelo `subagent_type` de `.claude/agents/`; nunca `general-purpose` mandado ler a definição | mesma seção; `.agent/SOPs/orchestration_workflow.md` |
| Modelo e effort pelo `MODELS.md` do repo (skill `model-hierarchy`) | `MODELS.md`, `.agent/System/model_hierarchy.md` |
| Subagente recebe `.agent/Prompts/_context/` num lote | Sub-Agent Execution Protocol |
| Implementação passa por `qa-runner` → `code-reviewer` | idem |
| Frontend nunca importa `*.dto.ts` com decorators de `class-validator`/`class-transformer` | `.agent/System/base_rules.md` |
| Lógica e estado de componente só em Facade | `AGENTS.md`/`CLAUDE.md` |
| Nunca `--no-verify` em commit ou push (decisão do dono, 2026-12-04) | salvae `.agent/SOPs/git_commit_instructions.md`; skill `git-hooks` |
| Bug: `/debugger` → `/spec` → `/task`; nunca `/debug` | `bot-pipeline-contracts`, lição 5 |
| Lição específica volta ao repo por PR em `.agent/SOPs/` ou `.agent/Plans/learning/`; nunca editar o que o `_base` sobrescreve | `bot-pipeline-contracts`, convivência |

## salvae (`~/Development/salvae/salvae`)

- Regras do repo: `.ruler/RULES.md` e `.claude/CLAUDE.md`.
- Schema só por migration gerada por `pnpm migration:generate` (DDL) ou `migration:create` (DML); nunca arquivo à mão nem timestamp inventado; registrar no array `migrations` do `typeOrmConfig`; testar com `pnpm db:reset`. Fonte: `.agent/SOPs/schema_sync_policy.md`.
- Produção: só o Deploy watch chama `POST /v1/database/migrate` e `GET /v1/database/migrate/status`; `MIGRATION_API_KEY` vai direto para variável do shell, sem eco; `revert`, `SELECT` e DML são do dono. Mesma fonte.
- Trava do dono: `DROP TABLE`, `DROP COLUMN`, backfill, `UPDATE`/`DELETE`, seed com `ON DUPLICATE KEY UPDATE`, baseline ou pré-check de SOP. Com trava, a release não é mergeada.
- `salvae-mysql-dev` é compartilhado entre worktrees: não rode `db:reset` em paralelo com outro worker do salvae.
- Zoneless em andamento (PRD-2026-09-036): `.agent/System/base_rules.md`.
- Hooks em worktree: `.agent/SOPs/git_hooks_worktrees.md`.
- Incidente: `.agent/SOPs/incident-response.md`, `pix_incident_runbook.md`, `enterprise_operations.md`.
- Roteiros de teste: `.agent/SOPs/e2e_manager_activation_flow.md`, `e2e_site_promo_code_fast_checkout.md`, `e2e_campaign_1111.md`.

## gdp-monorepo (`~/Development/guia/gdp-monorepo`)

- Fable só para planejar e sintetizar (`orchestrator`, `prd-writer`); `code-reviewer` em `opus` `xhigh` (decisão do dono, 2026-12-07). Fonte: `MODELS.md`.
- Produção é `master`; release só com commits do fluxo (`git log origin/master..origin/develop`).
- Loaders: cache flag de catálogo é `boolean`, nunca signal; loader Observable leva `finalize`; reload em `forkJoin` devolve `of(null)` no `catchError`, nunca `EMPTY`. Fonte: `.agent/System/base_rules.md`.
- Microserviços: `.agent/System/ms-auth-runbook.md`, `.agent/SOPs/ms-auth-rollback.md`, `.agent/SOPs/ms-auth-oauth-incident-response.md`.
- Migration sem SOP para bots: release com migration fica com o dono.

## juvis (`~/Development/juvis/juvis-monorepo`)

- Sem `develop`: PR de feature vai para `main`, e o merge já é a release (gate + janela 00:00–06:00).
- Mudança em API: ler `.agent/System/tenant_connection_math.md`, `permission_matrix.md`, `auth_token_policy.md`.
- Decisões de arquitetura: `.agent/System/decisions/`.
- Auditoria de escopo: `.agent/SOPs/scope-audit.md`. Credenciais Firebase: `.agent/SOPs/firebase_credentials_railway.md`.
- Migration sem SOP para bots: fica com o dono.
- Suítes: `apps/api-e2e` e `e2e/`.

## Fiscou (`~/Development/contabil/contabil`, hbrancalhao/contabil)

- **Agentes commitam, com hooks e validação do afetado.** Desde a contabil#246 (2026-12-06), agentes, bots e subagentes fazem stage, commit convencional (commitlint no `commit-msg`), push e PR em branch própria; o merge é do dono ou do Tasker depois do gate, e o Security só faz merge do Dependabot de revisão rápida (veja `security-guardian`). Nunca `--no-verify`; hook falhou → corrija ou pare e reporte o erro exato. O `pre-commit` roda só `gitleaks protect --staged` e `lint-staged` (prettier e eslint nos staged), sem teste: valide o afetado **antes** do commit, em background, com `pnpm nx affected -t lint test build --base=<base da SPEC ou origin/master> --parallel=2` ou `-p <projetos tocados>`, nunca o workspace inteiro (estoura a RAM). `code-reviewer` estático antes do commit final. Stage com paths explícitos (nunca `.env`, chaves ou relatórios de pentest). Fonte: `.agent/Prompts/_context/critical_rules.md`, `.agent/SOPs/git_commit_instructions.md` e `.agent/SOPs/git_hooks_worktrees.md`.
- **Nunca infira a base por `main` ou `HEAD~1`.** A base é `master` e vai declarada na SPEC. Mesma fonte.
- T1 é `opus` com advisor `fable` (`high`); Fable só para planejar e sintetizar (`orchestrator`, `prd-writer`, advisor); `code-reviewer` em `opus` `xhigh` (decisão do dono, 2026-12-07); T2 `opus` `xhigh`; T3 `sonnet` `high`; T4 `haiku`. Fonte: `MODELS.md` da raiz. A tabela do `CLAUDE.md` que mostra T1 `fable` está desatualizada; `MODELS.md` vence.
- Trunk em `master`, sem `develop` nem tags. Cada merge em `master` faz deploy no Railway `fiscou`/`staging`; não há produção. Staging dorme das 04:00 às 11:00 BRT (`.github/workflows/railway-staging-sleep.yml`).
- **Sem migrations:** `DB_SYNCHRONIZE=true`, as entities são o schema (`DEPLOY.html`). Trava: PR que remove ou renomeia coluna ou entity, ou muda tipo de coluna, não recebe merge automático: Needs you, porque o synchronize apaga dado no staging. SQL manual em `apps/api/src/app/database/migrations/` (rollout de RLS e colunas, com roteiro `.md` ao lado) é aplicado pelo dono: PR que acrescenta esse SQL também vai para Needs you. A SOP `.agent/SOPs/database_migration_generation.md` descreve a troca futura para migrations versionadas; enquanto `DB_SYNCHRONIZE=true` estiver no staging, vale o synchronize.
- Multi-tenant em quatro camadas (`@TenantScoped()`, `TenantContextService`, RLS no Postgres, banco por tenant sem `CONNECT` para `PUBLIC`): `.agent/System/multi_tenant_security.md` e `tenancy_architecture.md`. Credenciais de tenant nunca saem do backend; re-seal de KEK só em job de fundo; o scan de órfãos alerta e nunca dropa banco.
- Auth e tokens: `.agent/System/auth_security.md`.
- Frontend: `*.dto.ts` com decorators de `class-validator`/`class-transformer` nunca no FE; web signal-first sem zone.js (`.agent/System/base_rules.md`). PrimeNG só por componente (`p-button`, `p-select`, `p-date-picker`), nunca as diretivas `pButton`, `pDropdown`, `pCalendar`; sem `gray-*`, `slate-*`, cor fixa ou style inline (`critical_rules.md`).
- Boundaries do Nx: `feature → feature` só para libs `feature:embeddable` (ADR-226); `shell` compõe qualquer feature (ADR-229); `runtime:backend-only` nunca no FE e `runtime:browser-only` nunca no Nest. Fonte: `eslint.config.mjs` e `.agent/System/nx_architecture_rules.md`.
- Dependabot: auto-merge suspenso, merge manual pela matriz de `.agent/SOPs/dependabot_auto_merge.md`.
- SOPs da área em `.agent/SOPs/` (ex.: `rls_policy_testing.md`, `secret_rotation.md`, `data_breach_response.md`, `incident_postmortem_template.md`).
