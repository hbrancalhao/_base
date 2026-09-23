---
name: pr
description: Prepare, validate, create, or review a GitHub pull request with a structured test plan. Use for "$pr" requests.
---

# Pull request workflow

1. Interpret a PR number or `review` as review mode; otherwise prepare a creation draft from the supplied title.
2. Before pushing or creating a PR, confirm the current branch is not the protected base branch and run affected lint, test, and build against the target base.
3. In creation mode, show the generated title and body for confirmation before `git push` or `gh pr create`.
4. In review mode, obtain the PR diff and checks, then delegate code findings to `code-reviewer`.
5. Return the URL or review verdict, outstanding CI failures, changed scope, and test plan. Never merge, approve, request changes, or post a remote review without explicit user authorization.
