---
name: nx-playwright
description: Como o Playwright roda num monorepo Nx (@nx/playwright) - targets inferidos, cache, e2e-ci atomizado, webServer, BASE_URL. Use ao avaliar o portão e2e ou executar specs em um workspace Nx.
---

# Playwright em monorepo Nx

Fonte: código do `@nx/playwright` 22.3.3. Leia a versão do Nx no `package.json` da revisão; se for outra, confira com `nx show project <proj> --json` antes de confiar nos nomes.

## Instalação

- `nx add @nx/playwright` (com o prefixo do gerenciador de pacotes do repositório). Adiciona o plugin `@nx/playwright/plugin` no `nx.json`, com as opções `targetName` (padrão `e2e`) e `ciTargetName` (padrão `e2e-ci`).
- `nx g @nx/playwright:configuration --project=<proj> --webServerCommand="npx nx run <app>:serve" --webServerAddress=http://localhost:4200 [--directory=e2e] [--skipInstall]`
- Também aceita `--ciWebServerCommand`, `--ciWebServerAddress`, `--js`, `--linter`, `--rootProject`, `--skipPackageJson` e `--skipFormat`.
- Projeto antigo com executor `@nx/playwright:playwright`: `nx g @nx/playwright:convert-to-inferred [--project=x]`.
- Peer: `@playwright/test ^1.36`. Para usar o `--debug=cli` do playwright-cli, precisa de Playwright 1.59 ou superior.

## O que o plugin infere (por `playwright.config.*`)

| Target | Comando | Observação |
|---|---|---|
| `e2e` | `playwright test` com cwd `{projectRoot}` | `cache: true`. Inputs: `default`, `^production` e a versão do `@playwright/test`. |
| `e2e-ci--<arquivo.spec.ts>` | `playwright test <arquivo> --output=<sub>` | Uma task por spec. Os arquivos vêm do `testMatch`/`testIgnore`, com padrão `**/*.@(spec\|test).?(c\|m)[jt]s?(x)`. |
| `e2e-ci` | depende de todas as atomizadas | Em CI, distribui com Nx Agents. |
| `e2e-ci--merge-reports` | executor `@nx/playwright:merge-reports` | Junta os blob reports. `expectedSuites` = número de specs. |

**webServer:** se `reuseExistingServer: true` e `command` tiver o formato `nx run app:serve`, `nx serve app` ou o mesmo com prefixo `npx`/`pnpm`/`pnpm exec`/`yarn`/`bun`/`pnpx`, o plugin põe `dependsOn: app:serve` no target. Sem webServer, o target fica com `parallelism: false`.

## Preset `nxE2EPreset(__filename, { testDir })`

- `testDir` padrão `./src`. O gerador usa `./e2e`.
- `fullyParallel: true`.
- Com a variável `CI` definida: `forbidOnly`, `retries: 2` e `workers: 1`.
- Saídas, sem TS solution setup:
  - resultados em `dist/.playwright/<proj>/test-output`;
  - HTML em `dist/.playwright/<proj>/playwright-report`;
  - blob, só com `CI` ou `generateBlobReports`, em `dist/.playwright/<proj>/blob-report`.
- Com TS solution setup, tudo vai para `<proj>/test-output/playwright/{output,report,blob-report}`.
- O template gerado usa `baseURL = process.env['BASE_URL'] || '<webServerAddress>'`, `trace: 'on-first-retry'`, os projetos chromium, firefox e webkit, e `webServer` com `cwd: workspaceRoot`.

## Formas de executar

```bash
nx e2e <proj>                         # = nx run <proj>:e2e
nx e2e <proj> -- --project=chromium --grep @smoke --workers=1
nx e2e <proj> -- --headed | --ui | --debug | --last-failed
nx e2e <proj> -- e2e/login.spec.ts:12
nx run <proj>:e2e-ci--e2e/login.spec.ts
nx affected -t e2e | nx run-many -t e2e -p a,b
nx show project <proj> --web=false    # ver targets inferidos reais
cd <projRoot> && PLAYWRIGHT_HTML_OPEN=never npx playwright test --debug=cli   # depurar com playwright-cli attach
npx playwright show-report dist/.playwright/<proj>/playwright-report
```

## Regras do QA (onde o Nx engana)

O ambiente de teste é o do perfil do projeto (`.agent/System/project_profile.md` do repositório atendido, §7) e o do portão [e2e-gate](../e2e-gate/SKILL.md).

1. **Sempre `--skip-nx-cache`.** O `BASE_URL` não entra nos inputs do cache. Se o código não mudou, o Nx devolve o "passou" antigo mesmo que o ambiente tenha mudado ou esteja fora do ar. Cache hit nunca é `QA ok`.
2. **Saiba qual servidor o teste atinge.** Stack local: o `webServer` sobe a revisão, mas `reuseExistingServer: true` aproveita qualquer processo já na porta; confira que ele serve o SHA pedido. Ambiente remoto: use `BASE_URL=<url>` e não suba o webServer. Se o config tiver `webServer` com `dependsOn: serve`, rode com `--exclude-task-dependencies` ou direto pelo `npx playwright test` no `projectRoot`. Se não der para evitar o servidor local, o teste não vale para o ambiente remoto. Resultado em localhost nunca é relatado como teste do ambiente remoto.
3. Escolha um navegador: `-- --project=chromium`. Os três navegadores do template triplicam o tempo do smoke.
4. Marcador de smoke: `--grep @smoke` quando o repo marcar. Sem marcador, roda a suíte inteira.
5. Intermitente: com `CI=1`, o preset já faz `retries: 2`. Um teste que passa só no retry sai como `flaky` no relatório. Use o `--reporter=json` para classificar.
6. A evidência fica em `dist/.playwright/<proj>/`: o relatório HTML e os traces (`npx playwright show-trace <trace.zip>`).
