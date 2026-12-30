---
name: migrate
description: Report or migrate legacy Angular and TypeScript patterns to the repository's modern standards. Use for "$migrate" requests.
---

# Migration workflow

Parse `$migrate [standalone|control-flow|signals|inputs-outputs|inject|primeng|barrel-to-direct|all] [scope] [--mode=report|fix]`.

1. In both modes, before the scan, resolve `[base]` (`refactor` and `chore` use the feature row of "Base das PRs" in `.agent/System/project_profile.md` §3; ask when empty) and run `git fetch origin [base]`: the default scope depends on it.
2. In fix mode, require a clean tree (`git status --porcelain` empty) before anything else; if it is not, stop and ask, without stashing or discarding. Make a dedicated migration branch only if the user asks: with an explicit scope, create it before the scan (`git switch --no-track -c refactor/migrate-[type]-[date] origin/[base]`); with `affected`, stay on the current branch, because the scope is its work, and if nothing is affected say so and ask for a scope.
3. Invoke `migration-assistant` with the migration type, scope, and mode. Default scope is `affected` and default mode is `report`. In report mode, return affected files, line references, risks, and the recommended dependency order.
4. In fix mode, apply narrow batches and validate lint (`--base=origin/[base]`) after each batch. Finish a changed migration with affected lint and test (`--base=origin/[base]`) and build (`--base=origin/[base] --exclude=<excluded>`, the projects in "Projetos fora do build afetado" of `.agent/System/project_profile.md` §2; no `--exclude` when `nenhum` or empty), followed by `qa-runner` against `origin/[base]` → `code-reviewer` on the migration diff against `origin/[base]`, including what is not committed.
5. Never silently change behavior while modernizing syntax.
