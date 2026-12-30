---
name: debug
description: Investigate an error or unexpected behavior, identify the root cause, and coordinate a minimal verified fix. Use for "$debug" requests.
---

# Debug workflow

Treat the text after `$debug` as the error, stack trace, or reproduction report.

1. Spawn `bug-investigator` with the complete report and context pack. Require its structured root-cause analysis before editing.
2. Present the cause, affected files, confidence, and lowest-risk fix. Ask for missing reproduction details before guessing.
3. When implementation is requested, first resolve `[base]` (the row of the task type in "Base das PRs" of `.agent/System/project_profile.md` §3; ask when empty) and run `git fetch origin [base]`. Before the first edit, run `git status --porcelain -uall` and note what is already modified or untracked (the user's work); if there is any, warn the user and ask whether to continue, without stashing or discarding. Then give the confirmed diagnosis, `[base]`, and that list to `implementer`, which must not edit those files: if the fix needs one, stop and ask the user. Ask it to report every file it changed; require a regression test and scoped validation, with the changes left uncommitted (the gate comes before the commit). Repeat that request in every resend.
4. Gate before any commit: run `qa-runner` against `origin/[base]` in every case. With QA green, go to the repository root, set `merge_base=$(git merge-base origin/[base] HEAD)` in the same shell call that uses it, and stop if it is empty. Measure the whole fix diff, including what is not committed: `git diff --shortstat "$merge_base"` plus the lines of the new untracked files (`git ls-files -o --exclude-standard`), which `--shortstat` does not count. Up to ~300 changed lines the lead reviews it inline (maintainer decision); a larger diff goes to `code-reviewer`, which gets `git diff <that merge-base>` plus those untracked files, as in `$review`. The user's work may be counted too, which only makes the review stricter. Fix QA failures and critical/high findings and repeat the gate; any other edit after the review, whatever its reason or severity, repeats it too. Commit only after it passes: `git add` only the files you edited or `implementer` reported, including the new test, check `git diff --cached --name-only`, and commit naming those paths (`git commit -- <files>`), so that anything the user had staged stays out.
5. Report cause, changed files, regression coverage, validation, any remaining risk, and the user's changes left out of the commit.
