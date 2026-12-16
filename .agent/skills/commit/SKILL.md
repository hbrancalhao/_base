---
name: commit
description: Review staged changes, run required validation, and create one focused conventional commit. Use for "$commit" or when asked to commit changes.
---

# Conventional commit workflow

1. Invoke `git-operator` to inspect `git status` and the staged diff. Never stage unrelated files or use `git add .`.
2. Determine the conventional type and optional scope from the staged changes, following `.agent/SOPs/git_commit_instructions.md`.
3. Run `pnpm nx affected -t lint --base=HEAD~1`, `pnpm nx affected -t test --base=HEAD~1`, and `pnpm nx affected -t build --base=HEAD~1`.
4. If a check fails, report it and do not commit. If it passes, create a subject of at most 72 characters in `type(scope): imperative description` form.
5. Commit only the already reviewed staged files. Do not push unless the user separately asks.
