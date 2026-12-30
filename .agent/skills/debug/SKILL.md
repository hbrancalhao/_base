---
name: debug
description: Investigate an error or unexpected behavior, identify the root cause, and coordinate a minimal verified fix. Use for "$debug" requests.
---

# Debug workflow

Treat the text after `$debug` as the error, stack trace, or reproduction report.

1. Spawn `bug-investigator` with the complete report and context pack. Require its structured root-cause analysis before editing.
2. Present the cause, affected files, confidence, and lowest-risk fix. Ask for missing reproduction details before guessing.
3. When implementation is requested, first resolve `[base]` (the row of the task type in "Base das PRs" of `.agent/System/project_profile.md` §3; ask when empty) and run `git fetch origin [base]`. Before the first edit, `git status --porcelain` must be empty (investigation may run on a dirty tree); if it is not, stop and ask the user to commit or set aside their work, without stashing or discarding it. Then give the confirmed diagnosis and `[base]` to `implementer`; require a regression test and scoped validation, with the changes left uncommitted (the gate comes before the commit). Repeat that request in every resend.
4. Gate before any commit: run `qa-runner` against `origin/[base]` in every case. With QA green, go to the repository root, set `merge_base=$(git merge-base origin/[base] HEAD)` in the same shell call that uses it, and stop if it is empty. Measure the whole fix diff, including what is not committed: `git diff --shortstat "$merge_base"` plus the lines of the new untracked files (`git ls-files -o --exclude-standard`), which `--shortstat` does not count. Up to ~300 changed lines the lead reviews it inline (maintainer decision); a larger diff goes to `code-reviewer`, which gets `git diff <that merge-base>` plus those untracked files, as in `$review`. Fix QA failures and critical/high findings and repeat the gate; any other edit after the review, whatever its reason or severity, repeats it too. Commit only after it passes: check `git status --porcelain -uall` against what was reviewed, remove generated artifacts that are not part of the fix, then `git add -A` and commit.
5. Report cause, changed files, regression coverage, validation, and any remaining risk.
