---
name: migrate
description: Report or migrate legacy Angular and TypeScript patterns to the repository's modern standards. Use for "$migrate" requests.
---

# Migration workflow

Parse `$migrate [standalone|control-flow|signals|inputs-outputs|inject|primeng|barrel-to-direct|all] [scope] [--mode=report|fix]`.

1. Invoke `migration-assistant` with the migration type, scope, and mode. Default scope is `affected` and default mode is `report`.
2. In report mode, return affected files, line references, risks, and the recommended dependency order.
3. In fix mode, make a dedicated migration branch only if the user asks; apply narrow batches and validate lint after each batch.
4. Finish a changed migration with affected lint, test, and build, followed by `code-reviewer`.
5. Never silently change behavior while modernizing syntax.
