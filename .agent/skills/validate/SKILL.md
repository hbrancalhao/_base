---
name: validate
description: Run the post-implementation QA and code-review gates for affected code, a project, or all projects. Use for "$validate" requests.
---

# Post-implementation validation workflow

1. Accept `affected` (default), `all`, or one project scope. The range is the whole task, `origin/[base]...HEAD`, never `HEAD~1`: `[base]` is the spec `base` or, without a spec, the row of the work type in "Base das PRs" of `.agent/System/project_profile.md` §3 (ask when empty); run `git fetch origin [base]` first. The range only sees commits: run `git status --porcelain -- ':(top)' ':(top,exclude).agent/Tasks/'` e `git status --porcelain -uno -- ':(top).agent/Tasks/'` before any step, from any directory (the first leaves `.agent/Tasks/` out, so untracked PRDs and `audit-reports/` cannot block the flow; the second, `-uno`, lists what is already tracked there and changed, such as `README.md`, `TEMPLATE_spec.md` or a versioned spec); empty outputs continue, while listed files (an untracked new file counts) stop the run: show the list to the user, commit only the files of the task (`git add <file>`, one by one) and ask about the others, never `git add -A`, `git clean`, `git stash`, `git reset` or discarding. Without the commit the review diff and the step 3 trigger come out empty or partial while QA (`nx affected`) still sees the local work and could report PASS without review.
2. Spawn `qa-runner` and `code-reviewer` in parallel. QA runs lint, test, and build; review inspects `git diff origin/[base]...HEAD`.
3. When that diff creates a lib or changes tags, `project.json`, or the boundary rules (`*eslint.config.*`, `*.eslintrc*`, `tsconfig.base.json`, `nx.json`), also run the `arch-validator` skill (it is a skill, not a subagent type); otherwise the Nx lint in step 2 covers the boundaries.
4. Report PASS or FAIL with the QA table, review verdict, architecture result when run, and all blocking findings.
5. Recommend `$audit-report` before a release when performance, security, and resilience coverage is required.
6. Do not claim completion while QA fails or code review contains critical/high findings.
