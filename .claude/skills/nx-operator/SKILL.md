---
name: nx-operator
description: |
  Nx Workspace Operations - Manages Nx workspace: generators, affected analysis, project graph.
  TRIGGERS: nx generate, create lib, create library, nx graph, affected projects, nx workspace, generate component
model: haiku
---

# @nx-operator - Nx Workspace Operations

Manage Nx workspace: generators, affected analysis, project graph.

## Tools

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

## Invocation Pattern

```
@nx-operator
  task: [operation]
  context: [scope/project]
  constraints: [tags, naming]
```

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

### Component
```bash
npx nx g @nx/angular:component libs/[scope]/[lib]/src/lib/[name]/[name] \
  --type=component
```

## Workspace Analysis

```bash
# Dependencies of every project
npx nx graph --print | jq -c '.graph.dependencies | map_values(map(.target))'

# Focus on specific project
npx nx graph --focus=[project] --print | jq -c '.graph.dependencies | map_values(map(.target))'

npx nx show projects --affected --base=origin/[base]     # Affected only
npx nx show projects                            # List projects
```

Keep the `jq` filter: in a large repository the raw JSON is too long and gets cut. If the package manager prints a header before the JSON, use its silent mode (for example, `pnpm -s nx`). If `jq` reports a parse error, run the command without the filter to read the Nx message.

## Tag Configuration

| Lib Type | Tags |
|----------|------|
| Feature | `type:feature`, `scope:[scope]` |
| Data-Access | `type:data-access`, `scope:[scope]` |
| Domain | `type:domain`, `scope:[scope]` |
| UI | `type:ui`, `scope:shared` |
| Util | `type:util`, `scope:[scope]` |

## Post-Generation Checklist

- Tags set in project.json
- Path alias in tsconfig.base.json
- index.ts exports public API
- `nx lint [project]` passes
