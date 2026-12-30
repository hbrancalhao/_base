---
name: migrate
description: Report or migrate legacy Angular and TypeScript patterns to the repository's modern standards. Use for "$migrate" requests.
---

# Migration workflow

Parse `$migrate [standalone|control-flow|signals|inputs-outputs|inject|primeng|barrel-to-direct|all] [scope] [--mode=report|fix]`.

1. Invoke `migration-assistant` with the migration type, scope, and mode. Default scope is `affected` and default mode is `report`.
2. In report mode, return affected files, line references, risks, and the recommended dependency order.
3. In fix mode, resolve `[base]` (`refactor` and `chore` use the feature row of "Base das PRs" in `.agent/System/project_profile.md` §3; ask when empty) and run `git fetch origin [base]`; make a dedicated migration branch from `origin/[base]` only if the user asks; apply narrow batches and validate lint (`--base=origin/[base]`) after each batch.
4. Finish a changed migration with affected lint, test, and build (`--base=origin/[base]`), followed by `qa-runner` → `code-reviewer`.
5. Never silently change behavior while modernizing syntax.
