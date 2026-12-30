---
name: migrate
description: Report or migrate legacy Angular and TypeScript patterns to the repository's modern standards. Use for "$migrate" requests.
---

# Migration workflow

Parse `$migrate [standalone|control-flow|signals|inputs-outputs|inject|primeng|barrel-to-direct|all] [scope] [--mode=report|fix]`.

1. In both modes, before the scan, resolve `[base]` (`refactor` and `chore` use the feature row of "Base das PRs" in `.agent/System/project_profile.md` §3; ask when empty) and run `git fetch origin [base]`: the default scope depends on it. With the `affected` scope, in both modes, compute the set before the scan with `npx nx show projects --affected --base=origin/[base]`; if the list is empty, say so and ask for a scope.
2. In fix mode, require a clean tree (`git status --porcelain` empty) before anything else; if it is not, stop and ask, without stashing or discarding. Choose the branch before the scan: with an explicit scope, always create the migration branch (`git switch --no-track -c refactor/migrate-[type]-[date] origin/[base]`); with `affected`, stay on the current branch, because the scope is its work.
3. Invoke `migration-assistant` with the migration type, scope, mode, and `base`. Default scope is `affected` and default mode is `report`. In report mode, return affected files, line references, risks, and the recommended dependency order.
4. In fix mode, apply narrow batches and validate lint (`--base=origin/[base]`) after each batch. Finish a changed migration with affected lint and test (`--base=origin/[base]`) and build (`--base=origin/[base] --exclude=<excluded>`, the projects in "Projetos fora do build afetado" of `.agent/System/project_profile.md` §2; no `--exclude` when `nenhum` or empty), followed by `qa-runner` against `origin/[base]` → `code-reviewer` on the migration diff: `git diff $(git merge-base origin/[base] HEAD)` plus the untracked files of `git ls-files -o --exclude-standard`, as in `$review`.
5. Never silently change behavior while modernizing syntax.
