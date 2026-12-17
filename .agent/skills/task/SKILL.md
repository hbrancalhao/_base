---
name: task
description: Implement one pending SPEC through a dedicated implementer, QA, and code-review gate. Use for "$task" requests.
---

# Single-spec implementation workflow

1. Resolve a requested `WORK-xxxx` to `.agent/Tasks/SPEC_WORK_XXXX.md`; without an argument, list pending specs. Do not begin when no approved spec or accepted legacy task exists.
2. Spawn `implementer` with the complete spec and context pack. It owns only that scope, tests, validation, and a local conventional commit.
3. If validation fails twice, attach the evidence and escalate the same task only after recording why the normal implementer could not complete it.
4. Run `qa-runner` with the base (`base: [base]`: the spec frontmatter `base`; in legacy mode, the "Base das PRs" of `.agent/System/project_profile.md` §3), then `code-reviewer` against the completed diff. Return critical/high findings to the implementer.
5. Mark the spec `done` only after both gates pass and commit that status change; report files, commit, QA, and review verdict.
