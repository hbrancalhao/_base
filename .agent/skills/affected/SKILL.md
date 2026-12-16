---
name: affected
description: Run or report Nx affected projects for lint, test, build, all checks, or the dependency graph. Use for "$affected" workflow requests.
---

# Nx affected workflow

Interpret the text after `$affected` as one of `lint`, `test`, `build`, `all`, or `graph`; default to listing affected projects from `HEAD~1`.

1. Use `pnpm nx show projects --affected --base=HEAD~1` to list projects when no action is given (`nx affected` without `-t` fails).
2. For one check, run `pnpm nx affected -t <action> --base=HEAD~1`.
3. For `all`, run `pnpm nx affected -t lint test build --base=HEAD~1`.
4. For `graph`, run `pnpm nx graph --affected --print` (without `--print` it opens the browser). `affected:graph` no longer exists.
5. Report the command, projects, status, and concise failure locations. Do not fix code unless explicitly asked.
