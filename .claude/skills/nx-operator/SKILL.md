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

Use the Nx CLI through the repository's package manager (for example, `pnpm nx`, `npx nx` or `bunx nx`).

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

### Feature Library
```bash
pnpm nx g @nx/angular:library \
  --directory=libs/[scope]/feature-[name] \
  --name=[scope]-feature-[name] \
  --importPath=@project/[scope]/feature-[name] \
  --unitTestRunner=jest \
  --tags="type:feature,scope:[scope]"
```

### Data-Access Library
```bash
pnpm nx g @nx/angular:library \
  --directory=libs/[scope]/data-access \
  --name=[scope]-data-access \
  --importPath=@project/[scope]/data-access \
  --unitTestRunner=jest \
  --tags="type:data-access,scope:[scope]"
```

### Domain Library
```bash
pnpm nx g @nx/js:library \
  --directory=libs/[scope]/domain \
  --name=[scope]-domain \
  --importPath=@project/[scope]/domain \
  --bundler=none \
  --minimal \
  --tags="type:domain,scope:[scope]"
```

### UI Library
```bash
pnpm nx g @nx/angular:library \
  --directory=libs/shared/ui-[name] \
  --name=shared-ui-[name] \
  --importPath=@project/shared/ui-[name] \
  --unitTestRunner=jest \
  --tags="type:ui,scope:shared"
```

### Component
```bash
pnpm nx g @nx/angular:component libs/[scope]/[lib]/src/lib/[name]/[name] \
  --type=component
```

## Workspace Analysis

```bash
# Dependencies of every project
pnpm nx graph --print | jq -c '.graph.dependencies | map_values(map(.target))'

# Focus on specific project
pnpm nx graph --focus=[project] --print | jq -c '.graph.dependencies | map_values(map(.target))'

pnpm nx show projects --affected --base=main     # Affected only
pnpm nx show projects                            # List projects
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
