---
name: git-operator
description: |
  Git Operations - Manages git operations: analyzes changes, creates commits following conventions.
  TRIGGERS: git commit, create commit, commit changes, git status, analyze changes, conventional commit, git branch
model: haiku
---

# @git-operator - Git Operations

Manage git operations: analyze changes, create commits following conventions.

## Commit Convention

```
<type>(optional scope): <short message>

[detailed description if necessary]
```

### Types

| Type | When to Use |
|------|-------------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `style` | Formatting, no code change |
| `refactor` | No behavior change |
| `test` | Adding/modifying tests |
| `chore` | Build, CI, dependencies |

## Invocation Pattern

```
@git-operator
  task: [git operation]
  context: [what was changed]
  constraints: [format rules]
```

## Workflow

```bash
# 1. Check status
git status

# 2. View changes
git diff --staged
git diff

# 3. Recent patterns
git log --oneline -10

# 4. Stage files
git add [files]

# 5. Commit
git commit -m "type(scope): description"
```

## Scope Detection

| Path Pattern | Scope |
|--------------|-------|
| `libs/auth/*` | `(auth)` |
| `libs/user/*` | `(user)` |
| `libs/shared/ui-*` | `(ui)` |
| `apps/web/*` | `(web)` |
| Multiple libs | Omit scope |

## Pre-Commit Validation

- `npx nx affected -t lint --base=origin/[base]` passes
- `npx nx affected -t test --base=origin/[base]` passes
- The command of "Checagem de tipos (afetado)" in `.agent/System/project_profile.md` §2 passes, when configured
- `npx nx affected -t build --base=origin/[base] --exclude=<excluded>` passes (`[base]`: the spec `base` or the work-type row in "Base das PRs", `<excluded>`: "Projetos fora do build afetado"; both in `.agent/System/project_profile.md`; omit `--exclude` when `nenhum`/empty)
- Message follows convention

## Branch Naming

```
<type>/<description>

feat/user-profile-page
fix/auth-token-refresh
refactor/shared-utils
```
