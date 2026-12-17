---
name: spec
description: Convert approved developer PRDs into precise executable SPEC files and manage their lifecycle. Use for "$spec" requests.
---

# Specification workflow

1. Find `DEV_PRD_WORK_*.md` under `.agent/Tasks/` and accept only frontmatter `status: aprovado`.
2. Show the approved PRDs and ask for confirmation before generating specs.
3. Spawn one `spec-writer` per approved PRD in parallel; it must verify paths and write `SPEC_WORK_XXXX.md` with `status: pending`.
4. Review every resulting spec for valid paths, dependency order, direct imports, testing instructions, and complete frontmatter (`base` comes from the row of the task type in "Base das PRs" of the profile; an empty row is asked, never inferred).
5. For `$spec cleanup`, show the done specs and matching PRDs first; delete only after explicit confirmation.
