---
name: task-team
description: Implement multiple independent pending SPEC files with coordinated subagents and final quality gates. Use for "$task-team" requests.
---

# Multi-spec implementation workflow

1. List selected pending `SPEC_WORK_*.md`; use `$task` when exactly one is selected.
2. Read every selected spec and map overlapping paths. Sequence conflicts instead of allowing concurrent edits to the same file.
3. Spawn one `implementer` per independent spec with its full spec and context pack. Use isolated worktrees when the client supports them.
4. Wait for every agent, integrate in dependency order, and resolve only trivial integration conflicts. Return logic conflicts to the responsible implementer.
5. Run one aggregate `qa-runner` pass and one `code-reviewer` pass. Mark done only the integrated and approved specs when both gates pass (never the blocked ones, which stay blocked), and commit that status change.
