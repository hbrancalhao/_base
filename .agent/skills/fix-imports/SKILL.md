---
name: fix-imports
description: Report or repair import order, barrel imports, and circular dependencies for a chosen scope. Use for "$fix-imports" requests.
---

# Import organization workflow

Parse `$fix-imports [scope] [--mode=report|fix] [--checks=order|barrel|circular|all]`; defaults are `affected`, `report`, and `all`.

1. Invoke `import-fixer` with the parsed options.
2. Enforce import order: Angular, third-party, PrimeNG, project/shared, then local.
3. Prefer direct project imports over barrel imports.
4. In fix mode, change only imports and run `pnpm nx affected -t lint --base=HEAD~1` afterward.
5. Report each violation or applied fix with a file reference.
