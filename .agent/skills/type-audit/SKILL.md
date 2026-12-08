---
name: type-audit
description: Audit weak TypeScript typing and optionally repair only straightforward safe cases. Use for "$type-audit" requests.
---

# Type-safety workflow

Parse `$type-audit [scope] [--severity=all|critical|high] [--fix]`; defaults are `affected` and `all`.

1. Invoke `type-safety-auditor` with the scope and severity filter.
2. Report score, categories, top offender files, `file:line` evidence, safe replacements, and quick wins.
3. With `--fix`, change only explicit array types, obvious return types, or `any` to `unknown` where behavior is unchanged.
4. Validate changed files with affected lint and test. Leave ambiguous domains as recommendations.
