---
name: arch-audit
description: Perform a full architecture health audit for affected code, a project, scope, or all code. Use for "$arch-audit" requests.
---

# Architecture audit workflow

Parse `$arch-audit [scope] [--depth=quick|standard|deep] [--focus=category]`. Defaults are `affected`, `standard`, and `all`.

1. Invoke the `arch-doctor` skill with the parsed scope, depth, and focus.
2. Read only the architecture-knowledge documents relevant to the chosen focus.
3. Score each inspected category from 0 to 10 and classify findings as critical, high, medium, or low with `file:line` evidence.
4. For deep audits, save the resulting report to `.agent/Reports/arch-audit-YYYY-MM-DD.md`; otherwise return it in the chat.
5. End with a prioritized remediation plan. Do not modify source code during an audit.
