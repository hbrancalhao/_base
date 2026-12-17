---
name: validate
description: Run the post-implementation QA and code-review gates for affected code, a project, or all projects. Use for "$validate" requests.
---

# Post-implementation validation workflow

1. Accept `affected` (default), `all`, or one project scope. The range is the whole task, `origin/[base]...HEAD`, never `HEAD~1`: `[base]` is the spec `base` or, without a spec, the row of the work type in "Base das PRs" of `.agent/System/project_profile.md` §3 (ask when empty); run `git fetch origin [base]` first. The range only sees commits: require `git status --porcelain` empty (an untracked new file counts) before any step and, when it is not, stop and ask for the commit; otherwise the review diff and the step 3 trigger come out empty or partial while QA (`nx affected`) still sees the local work and could report PASS without review.
2. Spawn `qa-runner` and `code-reviewer` in parallel. QA runs lint, test, and build; review inspects `git diff origin/[base]...HEAD`.
3. When that diff creates a lib or changes tags, `project.json`, or the boundary rules (`*eslint.config.*`, `tsconfig.base.json`, `nx.json`), also run the `arch-validator` skill (it is a skill, not a subagent type); otherwise the Nx lint in step 2 covers the boundaries.
4. Report PASS or FAIL with the QA table, review verdict, architecture result when run, and all blocking findings.
5. Recommend `$audit-report` before a release when performance, security, and resilience coverage is required.
6. Do not claim completion while QA fails or code review contains critical/high findings.
