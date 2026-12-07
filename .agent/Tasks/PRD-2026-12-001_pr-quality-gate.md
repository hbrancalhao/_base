# PR Quality Gate — validações de pull request nos repositórios do fluxo - PRD

**ID**: PRD-2026-12-001
**Status**: Fases 1 e 2 implementadas em cinco PRs abertos. O CI do GDP aguarda runner de CI ou liberação do billing.
**Priority**: P2 (Medium)
**Created**: 2026-12-06
**Updated**: 2026-12-07
**Owner**: @halissonbrancalhao
**Origem**: lista de checks exibida numa palestra (evento em Florianópolis, 2026-12-06) — "Cursor Security Agent: Security Reviewer" e o workflow "PR Quality Gate" com os jobs Select quality checks, Application quality checks, Flavor artifact inspection, Microbenchmarks (non-blocking), OpenRouter Functions tests, Run Quality Gate e Comment quality summary. O workflow original não é público; a interpretação de cada job vem do nome, da documentação das ferramentas e do padrão de mercado (ver Referências).

---

## 🤖 AI Context Block

```yaml
feature:
  name: "pr-quality-gate"
  type: infra/ci
  scope: "Fases 1–2 em hbrancalhao/_base, guiadepostos/gdp-monorepo, salvae-org/salvae, hbrancalhao/contabil e juvis-org/juvis"
  complexity: L
  estimated_hours: 40-60 (todas as fases)

project_context:
  type: Nx Monorepos (Angular + NestJS; salvae e juvis com app mobile)
  package_manager: "pnpm no SalvAÊ, Fiscou e Juvis; npm no GDP; Bun, pnpm ou npm no _base, conforme o lockfile"
  ci: GitHub Actions
  runners:
    primary: "ci-pc no SalvAÊ, Fiscou e Juvis (WSL2 Ubuntu, labels self-hosted/linux/ci-pc, um runner por org/repo, um job por vez)"
    fallback: "ubuntu-latest via pick-runner (secret RUNNER_STATUS_TOKEN). O _base público usa ubuntu-latest."
    restricoes:
      - "O GDP tem runners de deploy dev/prod, aguarda ci-pc de CI e tem o fallback GitHub-hosted bloqueado pelo billing"
      - "O billing do GitHub-hosted afeta o pick-runner no SalvAÊ. O gate e as validações internas seguem no ci-pc."
      - "repos privados em org Free: rulesets/branch protection indisponíveis (HTTP 403 'Upgrade to GitHub Pro'); check obrigatório não é aplicável pelo GitHub"
      - "os 3 runners dividem o mesmo PC e o mesmo usuário; caminhos no HOME são compartilhados (ver lições)"
  orquestracao: bots do Orca (Tasker, Pull request review, Security, QA, Deploy watch) leem checks e vereditos

existing_assets:
  base: ".github/workflows/ci.yml e targets Nx do template"
  gdp: ".github/workflows/ci.yml, guarda effects:check e target migration-check do ms-auth"
  juvis: ".github/workflows/ci.yml (pick-runner + validate), tools/ci-gates/pr-ci.mjs (preflight/plan/execute/isolation)"
  salvae: ".github/workflows/{ci,security,codeql,claude,claude-code-review,tools-scripts-test,pick-runner}.yml, .agent/SOPs/ci_runner_selection.md, source-map-explorer instalado"
  contabil: ".github/workflows/{ci,codeql,action-pinning-audit,railway-staging-sleep}.yml (trivy-scan por imagem, dependency-scan)"

files_to_create_or_change:
  - ".github/workflows/ci.yml (cada repo): jobs select, gate, summary"
  - "tools/ci-gates/select.mjs (_base, GDP, SalvAÊ e Fiscou). O Juvis reutiliza pr-ci.mjs plan."
  - "tools/ci-gates/summary.mjs (os 5) — gera tabela Markdown a partir de toJSON(needs)"
  - "tools/ci-gates/artifact-inspect.mjs (fase 3)"
  - ".semgrep/ (fase 4)"
  - "bench/*.bench.ts (fase 5, opcional)"
  - ".agent/SOPs/pr_quality_gate.md (cada repo) — contrato do gate para humanos e bots"
```

---

## 📌 Executive Summary

As fases 1 e 2 padronizam o **PR Quality Gate** nos cinco repositórios. Um job seleciona as validações, o `gate` publica o veredito e o `summary` atualiza um comentário por PR interna. O CI usa o runner `ci-pc` quando disponível para execuções internas de confiança. O GitHub-hosted atende os casos de fallback, o `_base` público, forks e Dependabot. As fases seguintes acrescentam inspeção de artefatos, SAST com Semgrep, microbenchmarks e, quando houver uso de LLM no produto, evals.

O ganho principal não é bloquear merge pelo GitHub (indisponível no plano atual), e sim: um único check para os bots lerem, menos tempo de fila no PC (selecionar antes de rodar) e um resumo legível na PR.

---

## 🎯 Problem Statement

### Estado anterior à implementação
- Cada repo tem forma diferente: o juvis já seleciona por caminho (`pr-ci.mjs plan`) e roda tudo num job; o salvae e o Fiscou rodam todos os jobs sempre, com Nx affected dentro de cada um.
- No PC há **um job por vez por runner**: o CI do Fiscou soma ~47 min por PR; jobs que nada têm a ver com a mudança ocupam fila.
- Não há um veredito único de CI: o Tasker e o Pull request review precisam interpretar N checks, alguns vermelhos só por billing (Pick runner, OSV, CodeQL, claude-review no salvae).
- Não há resumo na PR; quem revisa abre cada log.
- Artefatos (bundle web, APK/AAB, imagem Docker) não são inspecionados, exceto trivy no Fiscou.
- Revisão de segurança depende de LLM (bots Orca, claude-code-review) — útil, mas não determinística.

### Desired State
- Os cinco repositórios adotam o contrato `select` → grupos → `gate` → `summary`.
- O gate aceita grupos dispensados pelo seletor e reprova se um grupo obrigatório selecionado ficar pulado.
- Falhas classificadas no resumo: **código**, **ambiente do runner**, **billing/infra**, **não bloqueante**.
- Fases 3–6 adicionadas de forma incremental, cada uma com flag para ligar/desligar.

---

## 📚 As 8 validações: o que são, o que podemos criar e como evoluir

Legenda de determinismo: **D** = determinístico (mesma entrada → mesmo resultado); **ND** = não determinístico (LLM, rede, medição).

### V1. Select quality checks — **D**
**O que é**: job inicial que lê o diff (base…head) e decide quais grupos rodam; publica outputs (ex.: `run_web=true`, `run_api=false`, `run_mobile=false`, `run_docs_only=true`).

**O que podemos criar**
- `_base`, GDP, SalvAÊ e Fiscou usam `tools/ci-gates/select.mjs` para selecionar targets Nx afetados e aplicar critérios específicos de cada projeto.
- O Juvis reutiliza `pr-ci.mjs plan`. O job `select` publica o plano, e `validate` executa os checks selecionados.
- Alterações em `.github/**`, `package.json`, lockfile, `nx.json` ou `tsconfig*.json` selecionam todos os grupos aplicáveis ao evento.

**Evolução**
1. Seleção por caminho (dorny/paths-filter ou script).
2. Seleção por Nx affected (projetos e tags).
3. Seleção por risco: arquivos de migration, auth, pagamento → grupos extras (schema-check, isolamento, Semgrep regras específicas).
4. Saída consumida pelos bots (Tasker usa o plano para escolher o perfil de revisão).

**Cuidados**: nunca colocar `paths:` no gatilho do workflow (o gate ficaria pendente); filtrar por `if:` no job.

### V2. Application quality checks — **D**
**O que é**: lint, typecheck, testes unitários/integração e build do que foi afetado.

**O que podemos criar**
- Padronizar os grupos: `lint`, `typecheck` (inclusive specs, como o `typecheck-spec` do salvae), `test` (com serviço de banco quando necessário), `build`.
- Store do pnpm persistente por runner em `$RUNNER_TOOL_CACHE/pnpm-store` e pnpm em `runner.temp` (lição de 2026-12-06).
- Timeouts explícitos em hooks de integração (`beforeEach` com `truncateAll` estourou 5 s sob carga no PC).

**Evolução**
1. Grupos separados com `needs: select` e `if:` por output.
2. Cache de Nx local por runner (sem Nx Cloud), com chave por lockfile.
3. Cobertura mínima por projeto afetado (sem bloquear no início; depois bloqueando só queda).
4. Testes de contrato API↔web quando DTOs mudarem.

### V3. Flavor artifact inspection — **D**
**O que é**: gerar os artefatos de cada variante/ambiente e inspecionar o resultado, não o código.

**O que podemos criar, por tipo de artefato**
- **Web (Angular, os 3 repos)**: build `staging` e `production`; checar budgets por bundle e comparar com a base (delta em KB); `gitleaks detect --no-git` no `dist/`; checar que o bundle de staging não contém URL/chave de produção e vice-versa (lista de padrões por ambiente); `source-map-explorer` (salvae) para anexar o top-N de módulos ao resumo.
- **Mobile (salvae React Native, juvis Expo)**: só quando `apps/mobile/**` ou `libs/mobile/**` mudar; build debug por variante; `aapt dump permissions` e diff contra a base (permissão nova = alerta); tamanho do APK/AAB contra a base; checar `applicationId`/bundle id e ícone por variante.
- **Docker (Fiscou, salvae)**: trivy (já existe no Fiscou) + tamanho da imagem e número de camadas contra a base; checar usuário não-root e ausência de `.env` na imagem.

**Evolução**
1. Web: budgets + gitleaks no dist (barato).
2. Docker: tamanho/camadas + checagens de imagem.
3. Mobile: permissões e tamanho (exige Android SDK no WSL ou só no GitHub-hosted; decidir).
4. Linha de base guardada por branch (artifact do último push em develop/main) para comparar sem rebuild da base.

**Cuidados**: build mobile é pesado no PC; rodar só quando selecionado. Segredos de assinatura nunca em job de PR.

### V4. Microbenchmarks (non-blocking) — **ND**
**O que é**: medir funções críticas no head e na base e reportar a diferença sem bloquear.

**O que podemos criar**
- `vitest bench` em funções puras e críticas: cálculo fiscal (Fiscou), cálculo de pagamento/benefício (salvae), regras de isolamento/consulta pesada (juvis).
- Rodar base e head **no mesmo job e na mesma máquina**, alternando, e reportar mediana e variação no resumo.

**Evolução**
1. Só relatório (continue-on-error).
2. Alerta quando regressão > X% em 3 execuções.
3. CodSpeed (instrumentado, menos ruído) se o projeto virar público ou houver orçamento — é pago para repositório privado.

**Cuidados**: o PC compartilhado gera ruído alto (3 runners, mesmo usuário). Prioridade baixa até haver runner dedicado.

### V5. OpenRouter Functions tests (evals de LLM) — **ND**
**O que é**: testes das funções do produto que chamam LLM (via OpenRouter): formato de saída, chamada de ferramentas com argumentos válidos, taxa de acerto mínima num conjunto fixo de casos.

**Situação atual**: nenhum dos três repos chama LLM no código de produto (verificado em 2026-12-06). **Não se aplica hoje.**

**O que podemos criar quando houver uso de LLM**
- Conjunto fixo de casos versionado (`evals/*.yaml`), executado com promptfoo ou com o eval do OpenRouter; chave em secret; limite mínimo de acerto; repetição de amostras para reduzir variância.
- Validação determinística dos argumentos de tool calls via schema (Zod) antes de qualquer checagem por LLM.

**Evolução**: começar não bloqueante; bloquear só a parte determinística (schema); evals com limite após estabilizar.

### V6. Security Reviewer (Cursor Security Agent) — **ND**
**O que é**: agente do Cursor que lê a PR com contexto do repo e comenta bugs de segurança exploráveis. Roda por Cursor Automations, exige plano Teams/Enterprise, pula PRs em draft e publica um comentário.

**Decisão**: **não adotar o do Cursor** (custo de plano, roda fora do runner do PC, duplica os bots Pull request review e Security do Orca).

**O que podemos criar (determinístico)**
- **Semgrep** no runner do PC com regras para NestJS e Angular (injeção, SSRF, `bypassSecurityTrust*`, `innerHTML`, guards ausentes em controllers, segredos), mais regras próprias do domínio (pagamento, multi-tenant).
- `gitleaks` no código (já no salvae) e no `dist/` (V3).
- Dependências: `pnpm audit --prod` com limiar crítico (já no salvae/Fiscou) + OSV.
- O revisor por LLM continua sendo o bot Pull request review/Security, não um check bloqueante.

**Evolução**
1. Semgrep com rulesets públicos, só relatório.
2. Regras próprias por repo (multi-tenant do juvis, pagamentos do salvae, fiscal do Fiscou); bloqueia só severidade alta.
3. SARIF no Security tab quando o plano permitir (CodeQL/GHAS hoje falha por billing).

### V7. Run Quality Gate — **D**
O agregador usa `if: always()` e lê os resultados dos grupos em `needs`. Reprova quando a seleção falha ou quando um grupo obrigatório falha, é cancelado ou é pulado apesar de constar no plano.

**O que podemos criar**
- Job `gate` nos cinco repositórios, lendo `toJSON(needs)` em script próprio.
- Lista de **falhas permitidas** (não bloqueantes): benchmarks, evals, jobs que só falham por billing (configurável por variável `CI_ALLOWED_FAILURES`).
- Contrato para bots: Tasker e Pull request review passam a ler só `gate` (e o veredito `pr-review/verdict`).

**Cuidados**: sem branch protection disponível, o gate não bloqueia merge pelo GitHub; o bloqueio é de processo (bots e dono).

### V8. Comment quality summary — **D**
**O que é**: comentário fixo na PR com a tabela de resultado por grupo, atualizado a cada push.

**O que podemos criar**
- `tools/ci-gates/summary.mjs` gera Markdown com grupo, status, duração, runner, link do log e classificação da falha. Grava em `$GITHUB_STEP_SUMMARY` e atualiza o comentário marcado com `<!-- pr-quality-gate -->` pela API do GitHub.
- Anexos: top-N de bundles (V3), diffs de permissão (V3), achados do Semgrep (V6), tabela de benchmarks (V4).

**Cuidados**: precisa de `pull-requests: write` só nesse job; em PR de fork ou Dependabot, cair para job summary sem comentar.

---

## 📐 Functional Requirements

### FR-01: Contrato único do gate
Os cinco repositórios expõem `select`, `gate` e `summary`. Os grupos de aplicação variam por projeto e estão documentados no respectivo `.agent/SOPs/pr_quality_gate.md`.

### FR-02: Seleção correta
Uma PR apenas de documentação roda o seletor, o gate e o resumo, além de `pick-runner` quando aplicável. Uma PR que muda o lockfile ou `.github/**` seleciona todos os grupos aplicáveis ao evento.

### FR-03: Veredito único
`gate` reprova se a seleção falhar ou se um grupo obrigatório selecionado falhar, for cancelado ou ficar pulado. Grupos dispensados pelo seletor e falhas explicitamente permitidas são aceitos.

### FR-04: Resumo na PR
Cada push atualiza um único comentário com a tabela de resultados e links; sem comentários duplicados.

### FR-05: Classificação de falhas
O resumo separa falha de código, de ambiente do runner, de billing/infra e não bloqueante.

### FR-06: Compatibilidade com o runner do PC e fallback
Os jobs de validação devem executar no `ci-pc` e no `ubuntu-latest` conforme a política de confiança e a disponibilidade de cada repositório. Ferramentas e caches do PC usam caminhos por runner.

### FR-07 (fase 3): Inspeção de artefatos web e Docker
Delta de tamanho por bundle e por imagem contra a base, gitleaks no `dist/`, checagem de URLs/chaves por ambiente.

### FR-08 (fase 3b): Inspeção mobile
Diff de permissões e tamanho de APK por variante quando o mobile for afetado.

### FR-09 (fase 4): SAST determinístico
Semgrep com rulesets e regras próprias; severidade alta bloqueia via `gate`.

### FR-10 (fase 5, opcional): Microbenchmarks
Relatório base×head não bloqueante para funções críticas declaradas.

### FR-11 (fase 6, condicional): Evals de LLM
Só se algum repo passar a chamar LLM: casos fixos, schema de tool calls bloqueante, evals não bloqueantes até estabilizar.

---

## 🗺️ Fases de implementação

| Fase | Escopo | Repos | Esforço | Efeito no tempo de CI no PC |
|---|---|---|---|---|
| 1 | V1 Select + V7 Gate | 5 | M | **Reduz** (pula grupos) |
| 2 | V8 Summary | 5 | S | Neutro |
| 3 | V3 Web + Docker | 3 | M | Aumenta pouco (só quando build roda) |
| 3b | V3 Mobile | salvae, juvis | L | Aumenta (só quando mobile muda) |
| 4 | V6 Semgrep | 3 | M | Aumenta pouco |
| 5 | V4 Benchmarks | Fiscou, salvae | M | Aumenta (não bloqueante) |
| 6 | V5 Evals LLM | quando houver uso | M | — |

Ordem recomendada: 1 → 2 → 3 → 4 → 3b → 5. Fase 6 só com gatilho de produto.

As bases da entrega são `main` no `_base` e no Juvis, `develop` no GDP e no SalvAÊ, e `master` no Fiscou.

### Registro das fases 1 e 2 — 2026-12-07

Os cinco PRs estão abertos. A tabela registra a execução mais recente de cada workflow principal.

| Repositório | Runner e resultado verificados | PR e execução |
|---|---|---|
| SalvAÊ | Seleção, lint, testes, schema, typecheck de specs, build, `gate` e resumo passaram no `ci-pc`. O seletor hospedado falhou por billing e a pipeline seguiu no PC. | [PR #218](https://github.com/salvae-org/salvae/pull/218) · [Execução](https://github.com/salvae-org/salvae/actions/runs/47722344181) |
| Fiscou | Lint, testes, build, auditoria, as três imagens do Trivy, `gate` e resumo passaram. As validações usaram o `ci-pc`. | [PR #250](https://github.com/hbrancalhao/contabil/pull/250) · [Execução](https://github.com/hbrancalhao/contabil/actions/runs/47722453778) |
| Juvis | O plano, os checks de aplicação, o `gate` e o resumo passaram. As validações usaram o `ci-pc`. | [PR #229](https://github.com/juvis-org/juvis/pull/229) · [Execução](https://github.com/juvis-org/juvis/actions/runs/47722351359) |
| GDP | O repositório tem acesso aos runners de deploy `dev` e `prod`. Falta um `ci-pc` dedicado ao CI. O billing impediu o início dos jobs hospedados. | [PR #508](https://github.com/guiadepostos/gdp-monorepo/pull/508) · [Execução](https://github.com/guiadepostos/gdp-monorepo/actions/runs/47722338131) |
| `_base` | Seleção, lint, typecheck, testes, build, `gate` e resumo passaram no `ubuntu-latest`. O template reconhece os lockfiles de Bun, pnpm e npm. | [PR #4](https://github.com/hbrancalhao/_base/pull/4) · [Execução](https://github.com/hbrancalhao/_base/actions/runs/47722332240) |

Os testes locais cobriram seleção de documentação, código e lockfile, reprovação de check obrigatório pulado e atualização do comentário. A série de PRs de aceitação por repositório e a medição da duração de uma PR só de documentação seguem pendentes.

---

## ✅ Acceptance Criteria (por fase)

- **Fase 1**: em cada repo, PR só de docs roda em < 2 min no PC; PR com mudança de lockfile roda todos os grupos; `gate` verde/vermelho conforme FR-03 em 3 PRs de teste (docs, código, lockfile).
- **Fase 2**: um único comentário por PR, atualizado em 2 pushes seguidos; links funcionam; classificação aparece em uma falha forçada.
- **Fase 3**: delta de bundle aparece no resumo; segredo de teste plantado no `dist/` é detectado; imagem com `.env` é detectada.
- **Fase 4**: regra Semgrep de teste dispara em código plantado e bloqueia via `gate` só na severidade alta.
- **Fase 5**: tabela base×head no resumo, sem afetar o `gate`.

---

## ⚠️ Riscos e restrições

| Risco | Mitigação |
|---|---|
| Sem branch protection (org Free) → gate não bloqueia merge | Bloqueio por processo: Tasker só mergeia com `gate` verde + veredito; reavaliar se o plano mudar |
| PC compartilhado: fila serial, ruído, colisões de porta e de pasta | Seleção agressiva; recursos por run (`run_id` em nomes, portas dinâmicas); store/tool cache por runner; segundo runner por org se a fila crescer |
| Billing do GitHub-hosted bloqueado no SalvAÊ e no GDP | O SalvAÊ segue no `ci-pc` quando o seletor hospedado falha. O GDP depende de acesso a um runner de CI ou da liberação do billing. |
| PC desligado → jobs em fila até 24 h | Fallback do pick-runner; documentar no SOP |
| Inspeção mobile exige Android SDK no WSL | Decidir: instalar no PC ou rodar só no GitHub-hosted quando houver billing |
| Checks ND (benchmarks, LLM) gerando ruído | Sempre não bloqueantes; só a parte determinística bloqueia |

---

## 🔒 Decisões tomadas

| # | Decisão | Rationale | Alternativa descartada |
|---|---|---|---|
| 1 | Não usar o Cursor Security Reviewer | Plano Teams/Enterprise, roda fora do PC, duplica bots existentes, ND | Assinar Cursor Teams |
| 2 | Agregador próprio em script | Sem dependência de action sem manutenção recente; regras de falha permitida sob controle | `re-actors/alls-green` |
| 3 | Seleção via Nx affected + regras sempre-roda | Monorepos Nx já sabem o grafo | Só paths-filter |
| 4 | Benchmarks e evals nunca bloqueiam no início | Ruído do PC e não determinismo | Bloquear por limiar desde o início |
| 5 | Evals de LLM só com uso real | Nenhum repo chama LLM hoje | Criar infraestrutura antecipada |

---

## ❓ Perguntas em aberto (para o dono)

1. Instalar Android SDK no WSL para a fase 3b ou deixar a inspeção mobile para quando houver billing no GitHub-hosted?
2. Qual limiar de delta de bundle vira alerta e qual bloqueia (ex.: +5% alerta, +15% bloqueia)?
3. Registrar um segundo runner por org (mesmo PC) para paralelizar, aceitando mais disputa de CPU/RAM?

---

## 🧠 Lições já aprendidas (2026-12-06, implantação do runner do PC)

- `pnpm/action-setup` instala em `~/setup-pnpm` por padrão; com vários runners no mesmo usuário, corrompe (`ENOTEMPTY`, `pnpm: command not found`). Usar `dest: ${{ runner.temp }}/setup-pnpm`.
- `actions/setup-node` com `cache: pnpm` falha no post em self-hosted; usar cache só em `runner.environment == 'github-hosted'` e store persistente em `$RUNNER_TOOL_CACHE`.
- Scripts que usam `node` antes do `setup-node` funcionam só no GitHub-hosted; instalar Node antes do primeiro uso.
- Hooks de teste de integração com timeout padrão (5 s) estouram sob carga do PC.
- Nomes fixos de container e portas fixas colidem entre runners do mesmo PC; usar `run_id`/`run_attempt` e portas dinâmicas.
- PRs do Dependabot nunca rodam no PC (actor, autor da PR ou branch `dependabot/`).

---

## 🔗 Referências

- Cursor — Security review: https://cursor.com/docs/security-review
- Cursor — Rollouts and Security Reviewer: https://prod.cursor.com/changelog/rollouts-and-security-reviewer
- Cursor — Bugbot: https://cursor.com/docs/bugbot
- alls-green (agregador): https://www.github.com/marketplace/actions/alls-green
- GitHub — troubleshooting required status checks: https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks
- CodSpeed + GitHub Actions: https://codspeed.io/docs/integrations/ci/github-actions
- Benchmarks em PR via Actions: https://werat.dev/blog/running-benchmarks-for-pull-requests-via-github-actions/
- openpgpjs/github-action-pull-request-benchmark: https://www.github.com/openpgpjs/github-action-pull-request-benchmark
- OpenRouter — gate de PR com evals: https://openrouter.ai/blog/tutorials/how-to-gate-pull-requests-on-llm-evals-in-ci/
- OpenRouter — testar tool calling: https://openrouter.ai/blog/tutorials/how-to-test-tool-calling-accuracy-in-ai-agents/
- promptfoo CI/CD: https://promptfoo.dev/docs/integrations/ci-cd/
- Expo — tamanho do app: https://docs.expo.dev/distribution/app-size/
- Sentry — size analysis (Expo): https://docs.sentry.io/platforms/react-native/guides/expo/size-analysis/
- Expo forums — permissões no build: https://forums.expo.dev/t/eas-build-requires-read-phone-state-permission-on-android/60532
