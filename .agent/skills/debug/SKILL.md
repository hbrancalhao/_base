---
name: debug
description: Investigate an error or unexpected behavior, identify the root cause, and coordinate a minimal verified fix. Use for "$debug" requests.
---

# Debug workflow

Treat the text after `$debug` as the error, stack trace, or reproduction report.

1. Spawn `bug-investigator` with the complete report and context pack. Require its structured root-cause analysis before editing.
2. Present the cause, affected files, confidence, and lowest-risk fix. Ask for missing reproduction details before guessing.
3. When implementation is requested, give the confirmed diagnosis to `implementer`; require a regression test and scoped validation, with the changes left uncommitted (the gate comes before the commit).
4. Gate before any commit: run `git fetch origin [base]` (`[base]`: the row of the task type in "Base das PRs" of `.agent/System/project_profile.md` §3; ask when empty), then `qa-runner` against `origin/[base]` in every case. With QA green, measure the whole fix diff, including what is not committed: `git diff --shortstat $(git merge-base origin/[base] HEAD)` plus the lines of the new untracked files (`git ls-files -o --exclude-standard`), which `--shortstat` does not count. Up to ~300 changed lines the lead reviews it inline (maintainer decision); a larger diff goes to `code-reviewer`. Fix QA failures and critical/high findings and repeat the gate; commit only after it passes.
5. Report cause, changed files, regression coverage, validation, and any remaining risk.
