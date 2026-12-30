---
name: migrate
description: Report or migrate legacy Angular and TypeScript patterns to the repository's modern standards. Use for "$migrate" requests.
---

# Migration workflow

Parse `$migrate [standalone|control-flow|signals|inputs-outputs|inject|primeng|barrel-to-direct|all] [scope] [--mode=report|fix]`.

1. In both modes, before the scan, resolve `[base]` (`refactor` and `chore` use the feature row of "Base das PRs" in `.agent/System/project_profile.md` §3; ask when empty) and run `git fetch origin [base]`: the default scope depends on it. With the `affected` scope, in both modes, the scope is the files the branch changed, listed before the scan from the repository root, in one shell call: `merge_base=$(git merge-base origin/[base] HEAD)` (stop if empty), then `git -c core.quotePath=false diff --name-only --diff-filter=d "$merge_base"` plus `git -c core.quotePath=false ls-files -o --exclude-standard`. Do not use `nx show projects --affected`, which adds dependents. A list with no file the migration applies to counts as empty: say so and ask for a scope. The list limits the scan: a reference outside it may be adjusted when the migration requires it, and the report names those files.
2. In fix mode, require a clean tree (`git status --porcelain` empty) before editing or switching branches; if it is not, stop and ask, without stashing or discarding. Choose the branch before the scan: with an explicit scope, always create the migration branch (`git switch --no-track -c refactor/migrate-[type]-[date] origin/[base]`); with `affected`, stay on the current branch, because the scope is its work, but with a detached HEAD, or on any branch listed in "Base das PRs", ask for an explicit scope.
3. Invoke `migration-assistant` with the migration type, scope (the file list for `affected`), mode, and `base`. Default scope is `affected` and default mode is `report`. In report mode, return affected files, line references, risks, and the recommended dependency order.
4. In fix mode, apply narrow batches and validate lint (`--base=origin/[base]`) after each batch. Finish a changed migration with affected lint and test (`--base=origin/[base]`) and build (`--base=origin/[base] --exclude=<excluded>`, the projects in "Projetos fora do build afetado" of `.agent/System/project_profile.md` §2; no `--exclude` when `nenhum` or empty), followed by `qa-runner` against `origin/[base]` → `code-reviewer` on the migration diff, as in `$review`: from the repository root, `git diff "$merge_base"` plus the untracked files of `git ls-files -o --exclude-standard`, with `merge_base=$(git merge-base origin/[base] HEAD)` set in the same shell call (stop if empty).
5. Never silently change behavior while modernizing syntax.
