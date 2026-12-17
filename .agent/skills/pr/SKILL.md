---
name: pr
description: Prepare, validate, create, or review a GitHub pull request with a structured test plan. Use for "$pr" requests.
---

# Pull request workflow

1. Interpret a PR number or `review` as review mode; otherwise prepare a creation draft from the supplied title.
2. Before pushing or creating a PR, `git fetch origin [base]` (`[base]`: the spec `base`, or the row of the work type (feature, bugfix, release, hotfix) in "Base das PRs" of `.agent/System/project_profile.md` §3; ask when empty), confirm the current branch is not the base, require `git status --porcelain` empty (a PR carries only commits; an untracked new file counts; otherwise stop and ask for the commit) and run affected lint, test, and build against `origin/[base]`: the affected build excludes the projects listed in "Projetos fora do build afetado" of `.agent/System/project_profile.md` §2 (`--exclude`; omit when `nenhum` or empty), while lint and test run without exclusion. A `$task-team` sprint opens its PR from the sprint branch to `[base]`.
3. In creation mode, show the generated title and body for confirmation before `git push` or `gh pr create`.
4. In review mode, obtain the PR diff and checks, then delegate code findings to `code-reviewer`.
5. Return the URL or review verdict, outstanding CI failures, changed scope, and test plan. Never merge, approve, request changes, or post a remote review without explicit user authorization.
