---
name: validate
description: Run the post-implementation QA and code-review gates for affected code, a project, or all projects. Use for "$validate" requests.
---

# Post-implementation validation workflow

1. Accept `affected` (default), `all`, or one project scope.
2. Spawn `qa-runner` and `code-reviewer` in parallel. QA runs lint, test, and build; review inspects the relevant diff.
3. Report PASS or FAIL with the QA table, review verdict, and all blocking findings.
4. Recommend `$audit-report` before a release when performance, security, and resilience coverage is required.
5. Do not claim completion while QA fails or code review contains critical/high findings.
