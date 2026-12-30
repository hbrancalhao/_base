---
name: review
description: Review a supplied diff, path, commit range, or recent working-tree changes against repository standards. Use for "$review" requests.
---

# Code review workflow

1. Resolve the input to an explicit diff; default to the whole task, from the repository root: `git diff "$merge_base"` plus the untracked files of `git ls-files -o --exclude-standard`, with `merge_base=$(git merge-base origin/[base] HEAD)` set in the same shell call (stop if empty), never `HEAD~1` (`[base]`: the spec `base` or the work-type row in "Base das PRs" of `.agent/System/project_profile.md` §3, ask when empty; `git fetch origin [base]` first).
2. Spawn `code-reviewer` with the diff and its context pack. Do not ask it to edit.
3. Require findings with severity, `file:line` evidence, impact, and an actionable correction.
4. Report a verdict of APPROVE, APPROVE_WITH_NOTES, or REQUEST_CHANGES first.
5. Treat critical and high findings as merge blockers; do not turn the review into a whole-codebase audit.
