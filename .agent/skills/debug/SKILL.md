---
name: debug
description: Investigate an error or unexpected behavior, identify the root cause, and coordinate a minimal verified fix. Use for "$debug" requests.
---

# Debug workflow

Treat the text after `$debug` as the error, stack trace, or reproduction report.

1. Spawn `bug-investigator` with the complete report and context pack. Require its structured root-cause analysis before editing.
2. Present the cause, affected files, confidence, and lowest-risk fix. Ask for missing reproduction details before guessing.
3. When implementation is requested, first resolve `[base]` (the row of the task type in "Base das PRs" of `.agent/System/project_profile.md` §3; ask when empty) and run `git fetch origin [base]`. Then give the confirmed diagnosis and `[base]` to `implementer`; require a regression test and scoped validation, with the changes left uncommitted (the gate comes before the commit). Repeat that request in every resend.
4. Gate before any commit: run `qa-runner` against `origin/[base]` in every case. With QA green, measure the whole fix diff, including what is not committed: `git diff --shortstat $(git merge-base origin/[base] HEAD)` plus the lines of the new untracked files (`git ls-files -o --exclude-standard`), which `--shortstat` does not count. Up to ~300 changed lines the lead reviews it inline (maintainer decision); a larger diff goes to `code-reviewer`, which gets `git diff $(git merge-base origin/[base] HEAD)` plus those untracked files, as in `$review`. Fix QA failures and critical/high findings and repeat the gate; any other edit after the review, whatever its reason or severity, repeats it too. Commit only after it passes, with an explicit `git add` of the reviewed files, including the new test.
5. Report cause, changed files, regression coverage, validation, and any remaining risk.
