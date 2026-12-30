# Testing, CI/CD & DevOps

## Conceito

A estrategia de qualidade combina **testes unitarios com Jest**, **lint com ESLint** (incluindo module boundaries), **CI com GitHub Actions** e **deploy com Docker + Azure**. O monorepo otimiza tudo via **affected commands** - so testa e builda o que mudou.

---

## 1. Estrategia de Testes

### Configuracao Jest

```typescript
// jest.config.ts (raiz)
import { getJestProjectsAsync } from '@nx/jest';

export default async () => ({
  projects: await getJestProjectsAsync(),
});

// jest.preset.js
const nxPreset = require('@nx/jest/preset').default;
module.exports = { ...nxPreset };
```

### Per-Project Config

```typescript
// packages/career/domain/jest.config.ts
export default {
  displayName: 'career-domain',
  preset: '../../../jest.preset.js',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  coverageDirectory: '../../../coverage/packages/career/domain',
};
```

### Organizacao de Testes

```
packages/career/domain/src/
├── server/
│   └── use-cases/
│       ├── create-job-opening.ts
│       └── create-job-opening.spec.ts    # Teste do use case
├── client/
│   └── use-cases/
│       ├── find-job-openings.ts
│       └── find-job-openings.spec.ts
└── test-setup.ts                         # Setup do ambiente de teste
```

### Testando Use Cases

```typescript
// create-job-opening.spec.ts
describe('CreateJobOpeningUseCase', () => {
  let useCase: CreateJobOpeningUseCase;
  let mockService: jest.Mocked<JobOpeningsService>;

  beforeEach(() => {
    mockService = {
      create: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    } as any;

    useCase = new CreateJobOpeningUseCase(mockService);
  });

  it('should create a job opening', async () => {
    const data = { title: 'Dev Senior', mode: 'remote' };
    const expected = { id: '1', ...data };
    mockService.create.mockResolvedValue(expected);

    const result = await useCase.execute(data);

    expect(result).toEqual(expected);
    expect(mockService.create).toHaveBeenCalledWith(data);
  });
});
```

**Principio**: Use Cases sao testados com mocks dos ports - zero dependencia de infraestrutura.

---

## 2. Lint & Module Boundaries

### ESLint como Guardiao de Arquitetura

```bash
# Lint todos os pacotes afetados
pnpm exec nx affected -t lint

# Fix automatico
pnpm exec nx run-many -t lint --fix
```

### O que o lint verifica

1. **Regras TypeScript**: Tipagem estrita, no-any, etc.
2. **Module Boundaries**: Imports entre camadas (ver 10-MODULE-BOUNDARIES.md)
3. **Code Style**: Prettier integration
4. **Best Practices**: ESLint recommended + Angular/NestJS rules

### Git Hooks

```bash
# .husky/commit-msg
pnpm exec commitlint --edit
```

O único hook do Git é o `commit-msg`, que valida a mensagem com o commitlint. Nenhum hook roda Prettier, ESLint, lint, test ou build: antes do commit rode `pnpm nx affected -t lint test --base=origin/[base]`, o comando de "Checagem de tipos (afetado)" do `project_profile.md` §2 (se houver) e `pnpm nx affected -t build --base=origin/[base] --exclude=<excluidos>` (`<excluidos>`: "Projetos fora do build afetado" do `project_profile.md` §2; sem `--exclude` se "nenhum" ou vazio), e o CI repete a validação só na PR para a branch de produção (ver "O que roda em cada PR", na seção 3).

---

## 3. CI Pipeline (GitHub Actions)

### Pull Request CI

```yaml
# .github/workflows/ci.yml
name: CI
on:
  pull_request:
    branches: [main, master]
    types: [opened, synchronize, reopened, ready_for_review]

concurrency:
  group: ${{ github.workflow }}-${{ github.event.pull_request.number }}
  cancel-in-progress: true

jobs:
  main:
    if: ${{ !github.event.pull_request.draft }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0           # Historico completo para affected

      - uses: pnpm/action-setup@v4
        with:
          version: 9.12.1

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'            # Cache de dependencias

      - run: pnpm install --frozen-lockfile

      - uses: nrwl/nx-set-shas@v4  # Define SHAs para affected

      # Executa lint, test e build APENAS nos pacotes afetados
      - run: pnpm exec nx affected -t lint test build --parallel=10
```

**Otimizacoes**:
- `fetch-depth: 0`: Historico completo para `nx affected` funcionar
- `cache: 'pnpm'`: Cache de node_modules entre runs
- `--parallel=10`: Ate 10 pacotes em paralelo
- `nx affected`: So testa o que mudou (nao o monorepo inteiro)

### O que roda em cada PR

| PR para | Workflows de validação (lint, test, build, e2e, segurança) | Code review da PR | Onde se valida |
|---|---|---|---|
| Base de integração | Não iniciam | Não recebe | Local: build, checagem de tipos ("Checagem de tipos (afetado)" do `project_profile.md` §2) e hook de commit, além do gate manual antes do commit (seção 2) |
| Branch de produção (`main`/`master`) | Rodam | Recebe | CI e code review |

- `push` em base de integração ou em branch de trabalho não dispara validação. Deploy, publicação, tag, `schedule` e `workflow_dispatch` seguem o próprio gatilho.
- A PR de release fica em rascunho até o head congelar; sem isso, cada merge na base de integração roda tudo de novo.
- `cancel-in-progress` só na validação, nunca em deploy.
- Trocar a base de uma PR gera `edited`, fora dos tipos padrão: a PR redirecionada para `main`/`master` não inicia o CI. Depois da troca, feche e reabra a PR ou envie um commit novo, e só mescle com o CI rodado no head.
- Check obrigatório de workflow que o filtro de branch deixou de iniciar fica pendente e trava o merge ([documentação do GitHub](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks)): antes de filtrar, liste os checks obrigatórios da base de integração. Mudar a proteção de branch exige OK do dono do repositório.
- Dependabot: aponte `target-branch` para a base de integração; sem isso, as PRs dele vão para a branch padrão. A opção vale para version updates: PRs de security updates vão sempre para a branch padrão ([documentação do GitHub](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference)). PR dele para a base de integração também fica sem CI: antes do merge, rode a validação local no head dela.
- Projeto sem base de integração (feature direto em `main`): toda PR roda tudo.

---

## 4. Deploy Pipeline

### Frontend → GitHub Pages

```yaml
build-deploy-front:
  runs-on: ubuntu-latest
  steps:
    - run: pnpm install --frozen-lockfile
    - run: pnpm exec nx build web --verbose

    - uses: peaceiris/actions-gh-pages@v4
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./dist/apps/web/browser
```

### Backend → Docker → Azure

```yaml
build-back:
  runs-on: ubuntu-latest
  steps:
    - uses: docker/build-push-action@v5
      with:
        context: .
        file: ./Dockerfile.server
        push: true
        tags: registry.azurecr.io/api:latest

deploy:
  needs: build-back
  runs-on: ubuntu-latest
  steps:
    - uses: azure/webapps-deploy@v3
      with:
        app-name: api
        images: registry.azurecr.io/api:latest
```

---

## 5. Docker

### Backend Dockerfile

```dockerfile
FROM node:22-alpine
ENV PORT=3000
WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .
RUN pnpm nx build server --verbose

EXPOSE $PORT
CMD ["node", "dist/apps/server/main.js"]
```

### Docker Compose (Desenvolvimento)

```yaml
services:
  mongodb:
    image: mongo:latest
    environment:
      MONGO_INITDB_ROOT_USERNAME: ${DB_USER}
      MONGO_INITDB_ROOT_PASSWORD: ${DB_PASS}
    ports:
      - 27017:27017

  server:
    build:
      context: .
      dockerfile: Dockerfile.server
    environment:
      - DB_HOST=mongodb
      - JWT_SECRET=${JWT_SECRET}
    ports:
      - 8080:3000
    depends_on:
      - mongodb

  web:
    build:
      context: .
      dockerfile: Dockerfile.front
    ports:
      - 4200:4200
    depends_on:
      - server
```

---

## 6. Affected Commands

O conceito mais poderoso do Nx: **so executar o que foi afetado pela mudanca**.

```bash
# Se mudou packages/career/domain/src/...
# Nx calcula o grafo de dependencias e determina:
# - career-domain (mudou)
# - career-data-access (depende de career-domain)
# - career-data-source (depende de career-domain)
# - career-resource (depende de career-data-source)
# - career-feature-shell (depende de career-data-access)
# - server (depende de career-resource)
# - web (depende de career-feature-shell)

pnpm exec nx affected -t lint test build
# Executa APENAS nesses pacotes, nao em todo o monorepo
```

---

## 7. Cache de Build

```json
// nx.json
{
  "targetDefaults": {
    "build": {
      "cache": true,
      "dependsOn": ["^build"]
    },
    "lint": { "cache": true },
    "test": { "cache": true }
  }
}
```

- Se nenhum arquivo mudou desde o ultimo build → **resultado do cache**
- `dependsOn: ["^build"]`: Build dependencias antes de buildar o pacote
- Cache local em `.nx/cache/`

---

## 8. Scripts de Desenvolvimento

```json
{
  "scripts": {
    "dev": "concurrently \"docker:compose:only:mongo\" \"nx run-many -t serve --projects=api,web\"",
    "affected": "nx affected -t lint test build",
    "lint:fix": "nx run-many -t lint --fix",
    "docker:compose": "docker compose up -d --build",
    "docker:compose:only:mongo": "docker compose up -d mongodb",
    "commit": "cz"
  }
}
```

---

## 9. Commit Convention

```javascript
// config/cz.config.js
module.exports = {
  types: [
    { value: 'feat',     name: 'feat:     Nova funcionalidade' },
    { value: 'fix',      name: 'fix:      Correcao de bug' },
    { value: 'docs',     name: 'docs:     Documentacao' },
    { value: 'style',    name: 'style:    Formatacao' },
    { value: 'refactor', name: 'refactor: Refatoracao' },
    { value: 'perf',     name: 'perf:     Performance' },
    { value: 'test',     name: 'test:     Testes' },
    { value: 'build',    name: 'build:    Build e dependencias' },
    { value: 'ci',       name: 'ci:       CI/CD' },
    { value: 'chore',    name: 'chore:    Tarefas gerais' },
    { value: 'revert',   name: 'revert:   Reverter commit' },
  ],
  scopes: [], // Populado automaticamente pelos packages
};
```

---

## Fluxo Completo: Codigo → Producao

```
Degrau 1: PR para a base de integração

1. Developer faz mudança
   ↓
2. Gate manual antes do commit:
   nx affected -t lint test --base=origin/[base]
   comando de "Checagem de tipos (afetado)" do project_profile.md §2 (se houver)
   nx affected -t build --base=origin/[base] --exclude=<excluidos>
   (<excluidos>: "Projetos fora do build afetado" do project_profile.md §2; sem --exclude se "nenhum" ou vazio)
   ↓ (se falhar, não commitar)
3. Push da branch de trabalho (não dispara validação)
   ↓
4. PR para a base de integração: validação local (build, checagem de tipos do passo 2, hook de commit), sem CI e sem code review
   ↓
5. Merge na base de integração

Degrau 2: PR de release para a branch de produção

6. PR de release, em rascunho até o head congelar
   ↓
7. PR pronta para review: CI roda nx affected -t lint test build --parallel=10
   ↓ (se falhar, PR bloqueada)
8. Code review + aprovação
   ↓
9. Merge na branch de produção
   ↓
10. Deploy pipeline:
    - Frontend: build → GitHub Pages
    - Backend: Docker build → Azure Container Registry → Azure Web App
```

Projeto sem base de integração: a PR da feature vai direto para a branch de produção e segue o degrau 2.

---

## Como Aplicar em Qualquer Projeto

1. **Jest com preset compartilhado** - config consistente em todo pacote
2. **Testes unitarios nos Use Cases** - mock dos ports
3. **ESLint com module boundaries** - arquitetura enforced automaticamente
4. **Gate antes do commit** - lint, checagem de tipos, test e build manuais; o hook `commit-msg` só valida a mensagem
5. **Affected commands** - so testa o que mudou
6. **Cache de build** - evita re-executar o que nao mudou
7. **CI na PR para a branch de produção** - lint + test + build no pipeline
8. **Docker multi-stage** - builds otimizados para producao
9. **Commit convention** - mensagens padronizadas com Commitizen
10. **Deploy separado** front/back - independencia de deploy
