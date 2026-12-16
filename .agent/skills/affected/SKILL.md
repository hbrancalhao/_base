---
name: affected
description: Run or report Nx affected projects for lint, test, build, all checks, or the dependency graph. Use for "$affected" workflow requests.
---

# Nx affected workflow

Interpret the text after `$affected` as one of `lint`, `test`, `build`, `all`, or `graph`; default to listing affected projects from `HEAD~1`.

1. Use `npx nx show projects --affected --base=HEAD~1` to list projects when no action is given (`nx affected` without `-t` fails).
2. For one check, run `npx nx affected -t <action> --base=HEAD~1`.
3. For `all`, run `npx nx affected -t lint test build --base=HEAD~1`.
4. For `graph`, list the projects with `npx nx show projects --affected --base=HEAD~1`, then run `npx nx graph --focus=[project] --print` for each one (without `--print` it opens the browser). `nx graph` with `--affected` still prints the whole workspace graph, and `affected:graph` no longer exists.
5. Report the command, projects, status, and concise failure locations. Do not fix code unless explicitly asked.
