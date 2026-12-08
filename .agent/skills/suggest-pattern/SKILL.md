---
name: suggest-pattern
description: Recommend repository-compatible design patterns for a feature, architectural problem, or integration. Use for "$suggest-pattern" requests.
---

# Pattern recommendation workflow

1. Interpret the supplied problem in the context of the current `libs/` structure and `.agent/System/architecture-knowledge/`.
2. Invoke `pattern-advisor`.
3. Return the primary and supporting patterns, the rationale, a concise repository-conformant skeleton, anti-patterns to avoid, and document references.
4. Do not implement code or create libraries unless the user asks a follow-up implementation task.
