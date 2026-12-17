---
name: update-docs
description: Analyze the current codebase and update the appropriate maintained project documentation without duplicating it. Use for "$update-docs" requests.
---

# Documentation maintenance workflow

1. Invoke `docs-writer` and read `.agent/README.md` before deciding which documentation owns the requested subject.
2. Inspect the current code and existing document rather than relying on stale templates or assumed versions.
3. Update the smallest accurate set of documentation files and their indexes. Preserve `.agent` organization and avoid duplicated rules. For a core rule, edit `.ruler/RULES.md`; `ruler apply` writes only ignored files (`/CLAUDE.md`, `/GEMINI.md`, `.codex/ruler-instructions.md`) and rewrites the tracked `.github/copilot-instructions.md`, while the tracked `.claude/CLAUDE.md` is hand-edited: adjust it and the Copilot file in the same commit.
4. Use Portuguese for user-facing documentation and the established language for technical documentation.
5. Check every relative link affected by the change and report updated files plus remaining documentation gaps.
