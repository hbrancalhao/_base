---
name: e2e-gate
description: Decide se um repo pode ser testado pelo QA. Use antes de qualquer execução de teste, em todo pedido `Testar <repo> <sha>` e na rodada agendada.
---

# Portão de elegibilidade e2e

O QA só executa testes em repo com setup completo de e2e Playwright. Teste unitário (Jest, Vitest, Karma, `nx test`) nunca conta como evidência de QA, mesmo que passe.

## Elegível só se TODOS forem verdade na revisão do SHA pedido

1. `playwright.config.(ts|js|mjs)` versionado (raiz ou projeto Nx com `@nx/playwright`).
2. `@playwright/test` em `devDependencies` e `npx --no-install playwright --version` funciona após o install.
3. Ao menos um `*.spec.ts` dentro do `testDir` do config.
4. Roda na stack LOCAL: `baseURL` em localhost, banco local com schema aplicado e seed, envs locais. Ambiente remoto só quando o perfil do projeto (`.agent/System/project_profile.md` do repositório atendido, §7) o nomear como ambiente de teste. Produção, nunca.
5. Login/estado resolvido por seed, fixture ou `storageState`, sem credencial no código.

Faltou um item → resposta `QA não executado <repo> <sha>: sem setup e2e Playwright (<item que falta>)`. Não é `QA ok` nem `QA falhou`, e a revisão fica sem evidência de QA: diga isso na resposta. O efeito sobre a release é o do perfil §7, "O resultado do QA bloqueia a release?": `sim` ou vazio segura até o dono decidir; `só avisa` não segura.

## Casos que NÃO contam

- Roteiros em Markdown sem spec Playwright.
- Scripts ad hoc de navegador (`*.browser.js`, runners Puppeteer próprios).
- "e2e" de API em Jest (`apps/*-e2e` com `@nx/jest`).
- Skills de agente que dirigem Chrome DevTools MCP manualmente.

Reavalie a cada SHA: elegibilidade de uma revisão não vale para a seguinte.

## Como executar quando elegível

Siga [playwright-cli](../playwright-cli/SKILL.md) e [playwright-tests](../playwright-cli/references/playwright-tests.md); em monorepo Nx, também [nx-playwright](../nx-playwright/SKILL.md):
- Rodar: `PLAYWRIGHT_HTML_OPEN=never npx playwright test --reporter=list,html` com trace `retain-on-failure`.
- Falha: rerodar só o teste com `--debug=cli` em background, `playwright-cli attach tw-XXXX`, `snapshot`/`console`/`requests`, screenshot e trace como evidência.
- Passou na 2ª tentativa (`--retries=1`, status `flaky`) → intermitente.
- O QA não edita spec nem aplica "heal": diagnóstico vai para a Triagem.
