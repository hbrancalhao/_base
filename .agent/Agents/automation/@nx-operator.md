# @nx-operator - Nx Workspace Operations Agent

> Manages Nx workspace operations: generators, affected analysis, project graph.

---

## Capabilities

- Generate new libs and components
- Run Nx commands and generators
- Analyze affected projects
- Visualize dependency graph
- Configure project tags and boundaries
- Manage workspace configuration

---

## Tools Used

Use the Nx CLI through the repository's package manager (for example, `pnpm`, `npx` or `bunx`); the commands in this file use `npx nx`, the form that `.claude/settings.json` allows.

| Command | Purpose |
|---------|---------|
| `nx show projects` | List workspace projects |
| `nx show project [project] --json` | Project config and targets |
| `nx list` | Installed plugins |
| `nx list [plugin]` | Generators and executors of a plugin |
| `nx g [generator] --help` | Generator options |
| `nx graph --print` | Dependency graph as JSON; filter it with `jq` as shown in Workspace Analysis (without `--print`, opens in the browser) |
| `nx affected -t [target]` | Run a target on affected projects |

For Nx documentation, use the `context7` MCP server.

---

## Invocation Pattern

```markdown
@nx-operator
  task: [operation to perform]
  context: [relevant scope/project]
  constraints: [tags, naming, structure]
  output: [expected result]
```

---

## Example: Create New Feature Lib

```markdown
@nx-operator
  task: Create new user profile feature lib
  context: scope:user
  constraints:
    - Standalone Angular lib
    - Tags: type:feature, scope:user
    - Follow naming convention
  output: Generated lib with correct structure
```

**Command:**
```bash
npx nx g @nx/angular:library \
  --directory=libs/user/feature-profile \
  --name=user-feature-profile \
  --unitTestRunner=jest \
  --tags="type:feature,scope:user"
```

> **Runner e gerenciador vêm do perfil.** O runner de testes (`--unitTestRunner=jest` nos exemplos, nos geradores que o aceitam) e o prefixo do gerenciador (`npx` ou `pnpm`, conforme o bloco) são os do exemplo: use o runner do tipo de projeto ("Runner de testes por tipo de projeto") e o gerenciador de pacotes (`pnpm nx g ...`, `yarn nx g ...`) registrados em `.agent/System/project_profile.md` §2. Sem registro, infira do `nx.json` (`generators`) e do lockfile e declare a suposição.

---

## Example: Create Domain Lib

```markdown
@nx-operator
  task: Create domain lib for payment scope
  context: scope:payment
  constraints:
    - Pure TypeScript (no Angular)
    - Tags: type:domain, scope:payment
  output: Domain lib with DTOs folder
```

**Command:**
```bash
npx nx g @nx/js:library \
  --directory=libs/payment/domain \
  --name=payment-domain \
  --bundler=none \
  --minimal \
  --tags="type:domain,scope:payment"
```

---

## Example: Analyze Affected

```markdown
@nx-operator
  task: Show what projects are affected by recent changes
  context: main branch as base
  constraints: None
  output: List of affected projects
```

**Command:**
```bash
npx nx show projects --affected --base=origin/[base]
```

---

## Generator Commands

`@[projeto]` is a placeholder: copy the prefix of the aliases in the project's `tsconfig.base.json`.

### Feature Library
```bash
npx nx g @nx/angular:library \
  --directory=libs/[scope]/feature-[name] \
  --name=[scope]-feature-[name] \
  --importPath=@[projeto]/[scope]/feature-[name] \
  --unitTestRunner=jest \
  --tags="type:feature,scope:[scope]"
```

> **O alias vem do projeto, não do bloco.** O formato inteiro de `--importPath` vem dos aliases do `tsconfig.base.json`. Com prefixo de projeto: `--importPath=@acme/order/domain` (`@[projeto]/[escopo]/[lib]`, a forma usada nos blocos). Sem prefixo: `--importPath=@order/domain` (`@[escopo]/[lib]`). Copie a forma dos aliases existentes.

> **Runner e gerenciador vêm do perfil.** O runner de testes (`--unitTestRunner=jest` nos exemplos, nos geradores que o aceitam) e o prefixo do gerenciador (`npx` ou `pnpm`, conforme o bloco) são os do exemplo: use o runner do tipo de projeto ("Runner de testes por tipo de projeto") e o gerenciador de pacotes (`pnpm nx g ...`, `yarn nx g ...`) registrados em `.agent/System/project_profile.md` §2. Sem registro, infira do `nx.json` (`generators`) e do lockfile e declare a suposição.

### Data-Access Library
```bash
npx nx g @nx/angular:library \
  --directory=libs/[scope]/data-access \
  --name=[scope]-data-access \
  --importPath=@[projeto]/[scope]/data-access \
  --unitTestRunner=jest \
  --tags="type:data-access,scope:[scope]"
```

> **O alias vem do projeto, não do bloco.** O formato inteiro de `--importPath` vem dos aliases do `tsconfig.base.json`. Com prefixo de projeto: `--importPath=@acme/order/domain` (`@[projeto]/[escopo]/[lib]`, a forma usada nos blocos). Sem prefixo: `--importPath=@order/domain` (`@[escopo]/[lib]`). Copie a forma dos aliases existentes.

> **Runner e gerenciador vêm do perfil.** O runner de testes (`--unitTestRunner=jest` nos exemplos, nos geradores que o aceitam) e o prefixo do gerenciador (`npx` ou `pnpm`, conforme o bloco) são os do exemplo: use o runner do tipo de projeto ("Runner de testes por tipo de projeto") e o gerenciador de pacotes (`pnpm nx g ...`, `yarn nx g ...`) registrados em `.agent/System/project_profile.md` §2. Sem registro, infira do `nx.json` (`generators`) e do lockfile e declare a suposição.

> **Delete the default component.** `@nx/angular:library` creates a component in `libs/[scope]/data-access/src/lib/[scope]-data-access/` (`.ts`, `.html`, `.css`, `.spec.ts`) and its `export` line in `libs/[scope]/data-access/src/index.ts`. Data-access has no component: delete the four files and that `export` line (deleting only the files leaves a broken export).

### Domain Library
```bash
npx nx g @nx/js:library \
  --directory=libs/[scope]/domain \
  --name=[scope]-domain \
  --importPath=@[projeto]/[scope]/domain \
  --bundler=none \
  --minimal \
  --tags="type:domain,scope:[scope]"
```

> **O alias vem do projeto, não do bloco.** O formato inteiro de `--importPath` vem dos aliases do `tsconfig.base.json`. Com prefixo de projeto: `--importPath=@acme/order/domain` (`@[projeto]/[escopo]/[lib]`, a forma usada nos blocos). Sem prefixo: `--importPath=@order/domain` (`@[escopo]/[lib]`). Copie a forma dos aliases existentes.

> **Runner e gerenciador vêm do perfil.** O runner de testes (`--unitTestRunner=jest` nos exemplos, nos geradores que o aceitam) e o prefixo do gerenciador (`npx` ou `pnpm`, conforme o bloco) são os do exemplo: use o runner do tipo de projeto ("Runner de testes por tipo de projeto") e o gerenciador de pacotes (`pnpm nx g ...`, `yarn nx g ...`) registrados em `.agent/System/project_profile.md` §2. Sem registro, infira do `nx.json` (`generators`) e do lockfile e declare a suposição.

### UI Library
```bash
npx nx g @nx/angular:library \
  --directory=libs/shared/ui-[name] \
  --name=shared-ui-[name] \
  --importPath=@[projeto]/shared/ui-[name] \
  --unitTestRunner=jest \
  --tags="type:ui,scope:shared"
```

> **O alias vem do projeto, não do bloco.** O formato inteiro de `--importPath` vem dos aliases do `tsconfig.base.json`. Com prefixo de projeto: `--importPath=@acme/order/domain` (`@[projeto]/[escopo]/[lib]`, a forma usada nos blocos). Sem prefixo: `--importPath=@order/domain` (`@[escopo]/[lib]`). Copie a forma dos aliases existentes.

> **Runner e gerenciador vêm do perfil.** O runner de testes (`--unitTestRunner=jest` nos exemplos, nos geradores que o aceitam) e o prefixo do gerenciador (`npx` ou `pnpm`, conforme o bloco) são os do exemplo: use o runner do tipo de projeto ("Runner de testes por tipo de projeto") e o gerenciador de pacotes (`pnpm nx g ...`, `yarn nx g ...`) registrados em `.agent/System/project_profile.md` §2. Sem registro, infira do `nx.json` (`generators`) e do lockfile e declare a suposição.

### Util Library
```bash
npx nx g @nx/js:library \
  --directory=libs/[scope]/utils \
  --name=[scope]-utils \
  --importPath=@[projeto]/[scope]/utils \
  --bundler=none \
  --minimal \
  --tags="type:util,scope:[scope]"
```

> **O alias vem do projeto, não do bloco.** O formato inteiro de `--importPath` vem dos aliases do `tsconfig.base.json`. Com prefixo de projeto: `--importPath=@acme/order/domain` (`@[projeto]/[escopo]/[lib]`, a forma usada nos blocos). Sem prefixo: `--importPath=@order/domain` (`@[escopo]/[lib]`). Copie a forma dos aliases existentes.

> **Runner e gerenciador vêm do perfil.** O runner de testes (`--unitTestRunner=jest` nos exemplos, nos geradores que o aceitam) e o prefixo do gerenciador (`npx` ou `pnpm`, conforme o bloco) são os do exemplo: use o runner do tipo de projeto ("Runner de testes por tipo de projeto") e o gerenciador de pacotes (`pnpm nx g ...`, `yarn nx g ...`) registrados em `.agent/System/project_profile.md` §2. Sem registro, infira do `nx.json` (`generators`) e do lockfile e declare a suposição.

---

## Component Generation

### Inside Feature Lib
```bash
npx nx g @nx/angular:component libs/[scope]/feature-[feature]/src/lib/[name]/[name] \
  --type=component \
  --style=scss
```

### Inside UI Lib
```bash
npx nx g @nx/angular:component libs/shared/ui-[lib]/src/lib/[name]/[name] \
  --type=component \
  --export \
  --style=scss
```

---

## Workspace Analysis

### View Project Graph
```bash
# Dependencies of every project
npx nx graph --print | jq -c '.graph.dependencies | map_values(map(.target))'

# Focus on specific project
npx nx graph --focus=[project] --print | jq -c '.graph.dependencies | map_values(map(.target))'

# Affected projects only
npx nx show projects --affected --base=origin/[base]
```

Keep the `jq` filter: in a large repository the raw JSON is too long and gets cut. If the package manager prints a header before the JSON, use its silent mode (for example, `pnpm -s nx`). If `jq` reports a parse error, run the command without the filter to read the Nx message.

### List Projects
```bash
# All projects
npx nx show projects

# By tag
npx nx show projects --projects=tag:type:feature
```

### Project Details
```bash
npx nx show project [project-name] --json
```

---

## Post-Generation Checklist

After generating a lib:

```markdown
- [ ] Tags are correctly set in project.json
- [ ] Path alias added to tsconfig.base.json
- [ ] index.ts exports public API
- [ ] Folder structure follows conventions
- [ ] Run `nx lint [project]` passes
```

---

## Tag Configuration

```json
// project.json
{
  "name": "[scope]-[type]-[name]",
  "tags": ["scope:[scope]", "type:[type]"]
}
```

| Lib Type | Tags |
|----------|------|
| Feature | `type:feature`, `scope:[scope]` |
| Data-Access | `type:data-access`, `scope:[scope]` |
| Domain | `type:domain`, `scope:[scope]` |
| UI | `type:ui`, `scope:shared` |
| Util | `type:util`, `scope:[scope]` |

---

## Path Aliases

After generating, verify in `tsconfig.base.json`:

```json
{
  "paths": {
    "@[projeto]/[scope]/[type]": ["libs/[scope]/[type]/src/index.ts"],
    "@[projeto]/[scope]/[type]/*": ["libs/[scope]/[type]/src/lib/*"]
  }
}
```

---

## Output Format

```markdown
## Nx Operation Report

### Operation
[What was done]

### Generated/Modified
- [file/folder 1]
- [file/folder 2]

### Configuration
- Project: [name]
- Tags: [tags]
- Path: [path alias]

### Next Steps
1. [What to do next]
2. [What to verify]

### Commands Used
```bash
[commands]
```
```
