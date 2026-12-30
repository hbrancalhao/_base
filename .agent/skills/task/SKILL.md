---
name: task
description: Implement one pending SPEC through a dedicated implementer, QA, and code-review gate. Use for "$task" requests.
---

# Single-spec implementation workflow

1. Resolve a requested `WORK-xxxx` to `.agent/Tasks/SPEC_WORK_XXXX.md`; without an argument, list pending specs. Do not begin when no approved spec or accepted legacy task exists.
2. The index must be empty before spawning (`git diff --cached --quiet`); if it is not, stop and ask. Spawn `implementer` with the complete spec and context pack. It owns only that scope, tests, validation, and a local conventional commit; the affected build excludes the projects listed in "Projetos fora do build afetado" of `.agent/System/project_profile.md` §2 (`--exclude`; omit when `nenhum` or empty), while lint and test run without exclusion.
3. If validation fails twice, attach the evidence and escalate the same task only after recording why the normal implementer could not complete it. Handle a `BLOCKED on WORK-XXXX:` report by the cause it states: validation that keeps failing counts as a validation failure and follows this escalation rule (set the spec back to `status: pending` before resending); a wrong or incomplete spec is fixed, set back to `status: pending`, and resent with the report, without counting; a missing decision or information is asked of the user and, with the answer, the spec is set back to `status: pending` and resent with it, without counting. In all three cases, run no gate and do not mark it `done`.
4. Run `git fetch origin [base]` (`[base]`: the spec frontmatter `base`; in legacy mode, the row of the task type in "Base das PRs" of `.agent/System/project_profile.md` §3; ask when empty), then `qa-runner` against `origin/[base]` in every case, before the review. Measure the diff with `git diff --shortstat origin/[base]...HEAD` (the whole task, never `HEAD~1`): up to ~300 changed lines the lead reviews it inline (maintainer decision); a larger diff goes to `code-reviewer`. Return QA failures and critical/high findings to the implementer.
5. Mark the spec `done` only after both gates pass and commit that status change only when the spec is tracked (`git check-ignore -q <spec>`: exit 0 means ignored); when it is ignored, just update the file. Never `git add -f`; report files, commit, QA, and review verdict.
