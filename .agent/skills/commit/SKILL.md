---
name: commit
description: Review staged changes, run required validation, and create one focused conventional commit. Use for "$commit" or when asked to commit changes.
---

# Conventional commit workflow

1. Invoke `git-operator` to inspect `git status` and the staged diff. Never stage unrelated files or use `git add .`.
2. Determine the conventional type and optional scope from the staged changes, following `.agent/SOPs/git_commit_instructions.md`.
3. Run `npx nx affected -t lint --base=origin/[base]`, `npx nx affected -t test --base=origin/[base]`, and `npx nx affected -t build --base=origin/[base] --exclude=<excluded>` (`[base]`: the spec `base` or the work-type row in "Base das PRs" of `.agent/System/project_profile.md` §3, ask when empty, `git fetch origin [base]` first; `<excluded>`: "Projetos fora do build afetado" §2, omit `--exclude` when `nenhum` or empty). The base is the task base, not `HEAD~1`.
4. If a check fails, report it and do not commit. If it passes, create a subject of at most 72 characters in `type(scope): imperative description` form.
5. Commit only the already reviewed staged files. Do not push unless the user separately asks.
