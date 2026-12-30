# Playwright E2E em Monorepo Nx

Como instalar, configurar e rodar testes e2e com Playwright em monorepo Nx usando o plugin `@nx/playwright`.

> **Regra de precedência:** se o projeto já tem e2e com README próprio (por exemplo, `apps/<projeto>-e2e/README.md`), vale o README dele: comandos, variáveis, ambiente e dados de teste. Este guia cobre o que o README do projeto não diz e serve de base para quem ainda não tem e2e.

> **Aplica-se a:** Nx 22 e 24 (o 23 não foi conferido) com `@nx/playwright` (peer `@playwright/test ^1.36`).
> **Conferido em:** 2026-12-16, no código e nos esquemas de `@nx/playwright` 22.3.3 (pacote npm) e 24.1.1 (pacote npm; o 23 não foi conferido). Nas duas, o plugin cria `e2e`, `e2e-ci--<spec>`, `e2e-ci` e `e2e-ci--merge-reports` (`@nx/playwright:merge-reports`, com `expectedSuites`). Em 2026-12-29, na 24.2.1 (pacote npm): a opção `installBrowsers`, a task `playwright-install` e a migração `update-24-2-0-turn-off-browser-install`; o aviso de `dependsOn`, na documentação do plugin na tag 24.2.1. Em outras versões, confira os nomes de targets e opções com `nx show project <proj> --json`.
> **Fontes:** [Nx: plugin Playwright](https://nx.dev/docs/technologies/test-tools/playwright/introduction) · [Playwright](https://playwright.dev/docs/intro)
>
> **pnpm:** em repos com pnpm, prefixe todos os comandos com `pnpm` (`pnpm nx e2e <proj>`, `pnpm nx add @nx/playwright`).

---

## 🎯 Quando o repo tem "setup completo de e2e"

Um repo só tem e2e de verdade quando **todos** os itens abaixo existem:

- ✅ `playwright.config.ts` versionado no projeto e2e
- ✅ `@playwright/test` em `devDependencies`
- ✅ Specs (`*.spec.ts`) dentro do `testDir` do config
- ✅ `baseURL` lido de `process.env['BASE_URL']`, com fallback para o endereço local
- ✅ `webServer` desligado quando `BASE_URL` está definido (ver [seção 5](#5-rodar-contra-ambiente-implantado))
- ✅ Login por seed, fixture ou `storageState`, **sem credencial no código** (credenciais vêm de variável de ambiente)

**❌ Faltou um item?** O repo não tem e2e. Não declare "e2e ok" com base em outra coisa (veja [O que NÃO conta como e2e](#7-o-que-não-conta-como-e2e)).

---

## 1. Instalação

### Adicionar o plugin

```bash
nx add @nx/playwright
```

Registra `@nx/playwright/plugin` no `nx.json` com as opções:

| Opção             | Padrão       | Uso                                                                      |
| ----------------- | ------------ | ------------------------------------------------------------------------ |
| `targetName`      | `e2e`        | Nome do target local                                                     |
| `ciTargetName`    | `e2e-ci`     | Nome do target atomizado para CI                                         |
| `installBrowsers` | task ligada  | Só a partir do Nx 24.2. Objeto com as chaves abaixo; `false` desliga     |

Chaves de `installBrowsers` (Nx 24.2+):

- `targetName`: padrão `playwright-install`.
- `browsers`: navegadores a instalar, com os nomes do `playwright install`; sem a chave, os padrões do Playwright.
- `withDeps`: pacotes de sistema; padrão `true` no Linux em CI, `false` no resto.
- `onlyShell`: instala só o Chromium headless shell; padrão `false`; exige Playwright 1.49.

Peer dependency: `@playwright/test ^1.36`.

### Gerar a configuração no projeto

```bash
nx g @nx/playwright:configuration \
  --project=<proj> \
  --webServerCommand="pnpm nx run <app>:serve" \
  --webServerAddress=http://localhost:4200 \
  --directory=e2e
```

Outras flags aceitas nas duas versões: `--js`, `--linter`, `--rootProject`, `--skipPackageJson`, `--skipFormat`, `--skipInstall`. Só no Nx 24: `--ciWebServerCommand`, `--ciWebServerAddress` e `--enableTypedLinting` (no Nx 22 a opção equivalente é `--setParserOptionsProject`).

O `playwright.config.ts` gerado:

```typescript
import { defineConfig, devices } from '@playwright/test';
import { nxE2EPreset } from '@nx/playwright/preset';
import { workspaceRoot } from '@nx/devkit';

const baseURL = process.env['BASE_URL'] || 'http://localhost:4200';

export default defineConfig({
  ...nxE2EPreset(__filename, { testDir: './e2e' }),
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'pnpm nx run <app>:serve',
    url: 'http://localhost:4200',
    reuseExistingServer: true,
    cwd: workspaceRoot,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
```

### Migrar projeto antigo (executor)

Projeto que ainda usa o executor `@nx/playwright:playwright` no `project.json`:

```bash
nx g @nx/playwright:convert-to-inferred            # todos os projetos
nx g @nx/playwright:convert-to-inferred --project=<proj>
```

---

## 2. Targets Inferidos

O plugin cria targets para todo projeto que tenha `playwright.config.*`. Não há target e2e escrito à mão no `project.json`.

| Target                  | Comando                                 | Observação                                                     |
| ----------------------- | --------------------------------------- | -------------------------------------------------------------- |
| `e2e`                   | `playwright test` (cwd `{projectRoot}`) | Uso local                                                      |
| `e2e-ci--<spec>`        | `playwright test <spec> --output=<sub>` | Uma task por arquivo de spec. Ex.: `e2e-ci--e2e/login.spec.ts` |
| `e2e-ci`                | Depende de todas as `e2e-ci--*`         | Em CI, distribui as specs com Nx Agents                        |
| `e2e-ci--merge-reports` | Executor `@nx/playwright:merge-reports` | Junta os blob reports; `expectedSuites` = número de specs      |

**Specs atomizadas:** vêm do `testMatch`/`testIgnore` do config. Padrão: `**/*.@(spec|test).?(c|m)[jt]s?(x)`.

### Task `playwright-install` (Nx 24.2+)

A partir do Nx 24.2, o plugin infere a task `playwright-install` na raiz do workspace, sem cache. O `e2e` e cada `e2e-ci--<spec>` dependem dela: se a instalação falha, os testes não rodam. `--exclude-task-dependencies` ([seção 5](#5-rodar-contra-ambiente-implantado)) também pula a instalação.

Ao migrar um workspace existente, `update-24-2-0-turn-off-browser-install` grava `"installBrowsers": false` nas entradas do plugin no `nx.json` que não configuram a opção, e o projeto continua instalando os navegadores como antes (`npx playwright install`, ou `--with-deps` no CI). Em execução com agente, o prompt da mesma migração pode religar a task (por exemplo, quando ela instalaria os mesmos navegadores que o CI): confira o `nx.json` depois de migrar.

⚠️ Um `dependsOn` próprio para essas tasks, em `targetDefaults` ou no projeto, substitui o inferido, inclusive a instalação, a menos que a lista traga o spread token `"..."`.

### Cache e inputs

- `e2e` e `e2e-ci--*` têm `cache: true`.
- Inputs: `default` + `^production` (ou `^default` se o `nx.json` não define `production`) + a versão de `@playwright/test`.
- ⚠️ **`BASE_URL` não entra nos inputs.** Mudar o ambiente alvo não invalida o cache (ver [seção 5](#5-rodar-contra-ambiente-implantado)).

### webServer e `dependsOn`

O plugin adiciona `dependsOn: <app>:serve` ao target quando o `webServer` do config tem:

- `reuseExistingServer: true`, **e**
- `command` no formato `nx run <app>:serve` ou `nx serve <app>`, com ou sem prefixo `npx`, `pnpm`, `pnpm exec`, `yarn`, `bun` ou `pnpx`.

Quando nenhum `webServer` gera `dependsOn` (sem `webServer`, sem `reuseExistingServer: true` ou com `command` fora desses formatos), `e2e` e `e2e-ci` recebem `parallelism: false`.

---

## 3. Preset `nxE2EPreset`

```typescript
...nxE2EPreset(__filename, { testDir: './e2e' })
```

| Comportamento     | Valor                                               |
| ----------------- | --------------------------------------------------- |
| `testDir` padrão  | `./src` (o gerador usa `./e2e`)                     |
| `fullyParallel`   | `true`                                              |
| Com `CI` definido | `forbidOnly: true`, `retries: 2`, `workers: 1`      |
| Blob report       | Só com `CI` definido ou `generateBlobReports: true` |

### Onde ficam os relatórios

`<projectRoot>` é o caminho do projeto e2e relativo ao workspace (ex.: `apps/web-e2e`), não o nome do projeto Nx.

| Saída                            | Sem TS solution setup                              | Com TS solution setup                              |
| -------------------------------- | -------------------------------------------------- | -------------------------------------------------- |
| Resultados (traces, screenshots) | `dist/.playwright/<projectRoot>/test-output`       | `<projectRoot>/test-output/playwright/output`      |
| Relatório HTML                   | `dist/.playwright/<projectRoot>/playwright-report` | `<projectRoot>/test-output/playwright/report`      |
| Blob report                      | `dist/.playwright/<projectRoot>/blob-report`       | `<projectRoot>/test-output/playwright/blob-report` |

---

## 4. Formas de Executar

```bash
# Suíte inteira
nx e2e <proj>                                   # = nx run <proj>:e2e

# Args do Playwright vão depois de --
nx e2e <proj> -- --project=chromium --grep @smoke --workers=1
nx e2e <proj> -- --headed
nx e2e <proj> -- --ui
nx e2e <proj> -- --debug
nx e2e <proj> -- --last-failed

# Um teste específico (arquivo:linha)
nx e2e <proj> -- e2e/login.spec.ts:12

# Uma spec atomizada
nx run <proj>:e2e-ci--e2e/login.spec.ts

# Vários projetos
nx affected -t e2e
nx run-many -t e2e -p <proj-a>,<proj-b>

# Ver os targets inferidos reais
nx show project <proj> --web=false

# Abrir relatório e trace
npx playwright show-report dist/.playwright/<projectRoot>/playwright-report
npx playwright show-trace <caminho>/trace.zip
```

### Debug com playwright-cli

Requer **Playwright 1.59+**. Rode no `projectRoot` e conecte com `playwright-cli attach`:

```bash
cd <projectRoot>
PLAYWRIGHT_HTML_OPEN=never npx playwright test --debug=cli
```

### Testes intermitentes

Com `CI=1`, o preset aplica `retries: 2`. Teste que passa só no retry aparece como `flaky` no relatório. Use `-- --reporter=json` para classificar os resultados.

---

## 5. Rodar contra Ambiente Implantado

Para validar homologação ou qualquer ambiente já publicado:

```bash
BASE_URL=https://<ambiente> nx e2e <proj> --skip-nx-cache --exclude-task-dependencies -- --project=chromium
```

| Regra                                            | Motivo                                                                                                                                                           |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ✅ Sempre `--skip-nx-cache`                      | `BASE_URL` não entra no cache. Sem mudança de código, o Nx devolve o resultado antigo, mesmo com o ambiente mudado ou fora do ar. **Cache hit não é evidência.** |
| ✅ `BASE_URL` apontando para o ambiente          | O config lê `process.env['BASE_URL']`                                                                                                                            |
| ❌ Não subir `webServer` local                   | Se o target tem `dependsOn: serve`, use `--exclude-task-dependencies` ou rode direto no `projectRoot` com `npx playwright test`                                  |
| ❌ Teste em localhost como validação de ambiente | Não valida o ambiente implantado                                                                                                                                 |

Alternativa sem Nx:

```bash
cd <projectRoot>
BASE_URL=https://<ambiente> npx playwright test --project=chromium --grep @smoke
```

⚠️ `--exclude-task-dependencies` e `npx playwright test` pulam toda dependência da task, não só o `dependsOn: serve`: inclusive `playwright-install` no Nx 24.2+, quando ligada. Em máquina limpa, instale os navegadores antes do comando desta seção (`npx playwright install`; em Linux de CI, `npx playwright install --with-deps`). O bloco `webServer` do `playwright.config` continua ativo: se a `url` dele não responder, o próprio Playwright sobe o `command` local, mesmo com `BASE_URL` definido. Se não der para evitar o servidor local, o repo **não** está pronto para rodar contra ambiente implantado.

Para desligar o `webServer` quando houver `BASE_URL`:

```typescript
export default defineConfig({
  // ...
  webServer: process.env['BASE_URL']
    ? undefined
    : {
        command: 'pnpm nx run <app>:serve',
        url: 'http://localhost:4200',
        reuseExistingServer: true,
        cwd: workspaceRoot,
      },
});
```

Com isso, `npx playwright test` no `projectRoot` com `BASE_URL` não sobe servidor local. O `dependsOn: serve` inferido pelo Nx continua existindo, então pelo Nx mantenha `--exclude-task-dependencies`.

A evidência (relatório HTML e traces) fica no diretório da [seção 3](#onde-ficam-os-relatórios).

---

## 6. Convenções

### Smoke

- ✅ Marque os testes de smoke com `@smoke` **no título** e filtre com `--grep @smoke`
- ✅ Smoke roda só em **chromium** (`--project=chromium`). Os três navegadores do template triplicam o tempo
- ❌ Sem marcador `@smoke` no repo, `--grep @smoke` não seleciona nada: rode a suíte inteira

```typescript
test('login com credenciais válidas abre o dashboard @smoke', async ({ page }) => {
  // ...
});
```

### Locators

- ✅ Semânticos: `getByRole`, `getByLabel`, `getByTestId`
- ❌ Seletores CSS/XPath acoplados à estrutura do DOM

```typescript
// ✅ Correto
await page.getByLabel('E-mail').fill(process.env['E2E_USER_EMAIL'] ?? '');
await page.getByRole('button', { name: 'Entrar' }).click();
await expect(page.getByTestId('dashboard-header')).toBeVisible();

// ❌ Incorreto
await page.locator('div.form > input:nth-child(2)').fill('user@empresa.com');
```

### Esperas

- ✅ Asserções com auto-wait (`expect(locator).toBeVisible()`)
- ❌ Sleeps (`page.waitForTimeout`)
- ❌ `networkidle`

### Credenciais

- ✅ Login por seed, fixture ou `storageState`; segredos vêm de variável de ambiente
- ❌ Usuário e senha literais na spec ou no config

---

## 7. O que NÃO conta como e2e

| Não é e2e                                        | Por quê                                                                                                        |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Testes Jest / unitários (inclusive TestBed)      | Não exercitam o app rodando no navegador. Ver [angular_unit_testing_guide.md](./angular_unit_testing_guide.md) |
| `api-e2e` em Jest (supertest)                    | Teste de integração HTTP, sem navegador                                                                        |
| Roteiros em markdown                             | Não são executáveis                                                                                            |
| Scripts Puppeteer ad hoc                         | Fora do `playwright.config`, sem targets Nx nem relatório                                                      |
| Verificação exploratória via Chrome DevTools MCP | Útil para inspecionar uma tela, mas não é suíte versionada nem reproduzível                                    |

---

## 📚 Referências

- [jest_reference.md](./jest_reference.md) — testes unitários
- [angular_unit_testing_guide.md](./angular_unit_testing_guide.md) — padrões de teste Angular
- [nx_architecture_rules.md](./nx_architecture_rules.md) — boundaries e tags
- [Playwright: Test configuration](https://playwright.dev/docs/test-configuration)
- [Playwright: Locators](https://playwright.dev/docs/locators)
