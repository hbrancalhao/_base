# Referência: matriz de dependências

Conferido em 2026-12-02 contra `eslint.config.mjs` de salvae, gdp-monorepo e juvis-monorepo, e em 2026-12-06 contra o do Fiscou (contabil). A matriz canônica abaixo é a dos 3 primeiros; o Fiscou tem delta próprio na seção 2. Se o lint do repo mudou, ele vence este arquivo.

## 1. Matriz canônica (interseção prática dos 3 repos)

Linha importa de coluna. ✅ permitido, ⚠️ só tipos/contratos, ❌ proibido.

| De ↓ / Para → | shell | feature | data-access | data-source | domain | ui | util |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| app | ✅ | ✅ | ✅ | ✅ (app BE) | ✅ | ✅ | ✅ |
| shell | ❌ | ✅ | ✅ | ❌ | ❌ (salvae ✅) | ✅ | ✅ |
| feature | ❌ | ❌ (juvis ✅) | ✅ | ❌ | ⚠️ | ✅ | ✅ |
| data-access | ❌ | ❌ | ❌ (salvae/juvis ✅) | ❌ | ✅ | ❌ | ✅ |
| data-source | ❌ | ❌ | ❌ | ❌ (salvae/juvis ✅) | ✅ | ❌ | ✅ |
| domain | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ (juvis ❌) |
| ui | ❌ | ❌ | ❌ (salvae: dívida ADR-11) | ❌ | ⚠️ | ✅ | ✅ |
| util | ❌ | ❌ | ❌ | ❌ | ❌ (juvis ✅) | ❌ | ✅ |

⚠️ = interfaces, enums, types e schemas Zod. Nunca `*.dto.ts`.

## 2. Deltas por repo

### salvae
- Tipos extras: `type:microservice` → data-access, data-source, domain, util (comentário diz "api", mas não existe `type:api`). `type:lib` aceito por `app`. `type:testing`.
- `shell → domain` liberado (ADR-11: mobile-shell consome tipos de rota de `@mobile/domain`).
- `feature → domain` e `ui → domain|data-access` "anistiados" (ADR-11). `ui → data-access` é **dívida registrada**: paga no mobile (ISSUE-248, `allSourceTags: ['scope:mobile','type:ui']`) e em `scope:enterprise` + `type:ui`; panel/site ainda devem. Não crie dependência nova `ui → data-access`.
- Isolamento de app-scopes: `panel`, `site`, `mobile`, `checkout` não se importam entre si. Domain-scopes ficam livres.
- `*.dto` em FE barrado por `no-restricted-imports` (`@*/**/dtos/*.dto`) em `libs/panel/**`, `libs/site/**`, `libs/*/data-access/**`, `libs/checkout/**`, `libs/enterprise/ui/**`, `libs/shared/ui-spreadsheet/**`.
- Regra de seletor: `CacheModule.register()` proibido em lib (ISSUE-257).

### gdp-monorepo
- Matriz mais próxima da canônica; `data-access`/`data-source` sem cross-scope do mesmo tipo.
- `feature`/`data-access` banem `class-validator`, `class-transformer`, `@nestjs/*`, `typeorm`.
- Escopo restritivo por `onlyDependOnLibsWithTags`: `panel → panel|shared`; `auth → auth|shared|type:util`; `bff → bff|shared|type:util`; `shared → shared`; `mobile → mobile|shared` (sem `@angular/*`, `primeng/*`).
- `scope:panel notDependOnLibsWithTags: ['type:data-source']`: defesa contra barrel de data-source levando TypeORM/Nest ao browser (109 erros de esbuild só em prod).
- `@shared/domain` (`scope:shared` + `type:domain`) é contrato puro consumido por Node, Angular e React Native: bane `@angular/*`, `primeng/*`, `react*`, `expo*`, `@nestjs/*`, `class-*`, `typeorm`, `rxjs`.
- Tag de runtime: `runtime:pure` (sem framework), `runtime:angular` (mobile não pode depender).
- `domain → domain` só sobrevive às regras de escopo quando o alvo é `@shared/domain`.

### juvis-monorepo
- `domain → domain` apenas (nem util). `util → util|domain` (inverso dos docs).
- `feature → feature` e `shell → shell` permitidos.
- Backend em camadas extras: `type:core` → domain, util, infrastructure, core; `type:infrastructure` → domain, data-source, util, infrastructure, core; `data-source → core|infrastructure` também. Atenção: `core ↔ infrastructure` se permitem mutuamente, o que deixa ciclo possível; vigie `nx graph`.
- Escopos `web`, `landing`, `mobile` isolados por `notDependOnLibsWithTags`; `shared` não depende deles.
- `enforceBuildableLibDependency: true`.

### Fiscou (contabil)
- `type:feature` → só `feature:embeddable`, `data-access`, `ui`, `util` (ADR-226). Sem `feature → domain` direto, diferente dos outros 3: o tipo vem pelo `data-access`.
- `type:shell` (ADR-229) → `feature` (qualquer uma), `data-access`, `ui`, `util`.
- `data-access → domain|util`; `data-source → domain|util|data-source`; `domain → util` apenas (sem `domain → domain`); `ui → ui|util` (sem `ui → domain`); `util → util|domain`.
- Composition root Nest: `type:app-server` (`apps/api`, `apps/ms-data`) → feature, data-access, data-source, domain, ui, util. `type:app` (FE) → feature, data-access, ui, util, shell.
- `class-validator`/`class-transformer` banidos em feature, shell, data-access, ui e app. `runtime:backend-only` barrado em feature e shell; `runtime:browser-only` barrado em data-source, domain e app-server.
- Escopos por domínio fiscal (`scope:fiscal`, `finance`, `obligation`, `tenancy`, `retention`, `notification` e outros), cada um com `onlyDependOnLibsWithTags` próprio e comentário do motivo no `eslint.config.mjs`. Consulte o arquivo antes de criar aresta nova entre escopos.

## 3. Divergências dos docs de `_base` (não aplique cegamente)

| Doc | Diz | Realidade nos repos | Use |
|---|---|---|---|
| knowledge-base 10 | camadas `api`, `domain`, `data`, `resource`, `feature`, `ui`, `util`, `app` | não há `api`, `data`, `resource`; há `data-access`/`data-source`/`shell` | tipos do repo |
| nx_architecture_rules, libs_architecture_pattern | `feature ↛ domain` (re-exportar via `data-access/interfaces.ts`) | `feature → domain` liberado nos 3 | importar interface direto do domain; re-export só se o repo já tiver o padrão |
| idem | `ui ↛ domain` | `ui → domain` liberado nos 3 | tipos sim, DTO não |
| nx_architecture_rules | `domain → api, util`; `type:api` com `bannedExternalImports: ['*']` descrito como "HTTP clients" | `type:api` não existe; banir `*` impediria qualquer cliente HTTP | ignorar `type:api` |
| libs_architecture_pattern | `domain → util` apenas | `domain → domain` liberado (composição de tipos) | seguir lint |
| knowledge-base 10 | `util → api` | juvis `util → domain`; salvae/gdp `util → util` | seguir lint |
| libs_architecture_pattern | `data-source` contém controllers e "business logic" em services | coerente com os repos, mas contradiz o KB (use cases no domain, controllers em `resource`) | regra pura no domain, orquestração e IO no data-source |
| libs_architecture_pattern | domain "NÃO PODE ter lógica de negócio" | KB 01–03: domain é onde a regra mora | domain sem IO/framework, mas com regras puras e ports |
| nx_architecture_rules | facade "in feature library" (exemplo) e "in data-access" (checklist) | — | data-access por padrão |
| nx_architecture_rules | `.eslintrc.json` | repos usam `eslint.config.mjs` (flat) | flat config |
| knowledge-base 12 | `provideZoneChangeDetection` | interface-dto exige zoneless | zoneless |

## 4. Comandos úteis

```bash
nx show project <lib> --json | jq '.tags'
nx graph --focus=<lib>
nx affected -t lint --base=origin/main
grep -rn "from '\.\./\.\./\.\./" libs | grep -v node_modules     # bypass relativo entre libs
grep -rn "dtos/.*\.dto'" libs/*/data-access libs/*/feature-* libs/*/ui* apps/*web*   # DTO no FE
```
