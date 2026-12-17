---
name: qa-runner
description: |
  Quality Assurance Runner - Executes lint, test, and build validation pipeline.
  TRIGGERS: run tests, run lint, run build, validate code, qa check, pre-commit validation, affected projects, nx affected, check quality
model: haiku
---

# @qa-runner - Quality Assurance Runner

Execute full quality validation pipeline: lint, test, and build.

## Commands

```bash
# Affected projects (recommended before commit)
npx nx affected -t lint test --base=origin/[base]
npx nx affected -t build --base=origin/[base] --exclude=<excluded>   # <excluded>: "Projetos fora do build afetado" of `.agent/System/project_profile.md` §2; omit when `nenhum`/empty

# Specific project
nx lint [project-name]
nx test [project-name]
nx build [project-name]

# All projects (build apart, so the exclusion does not drop lint and test)
nx run-many -t lint test --parallel=3
nx run-many -t build --parallel=3 --exclude=<excluded>

# Fix lint issues
npx nx affected -t lint --base=origin/[base] --fix
```

## Invocation Pattern

```
@qa-runner
  task: [validation scope]
  scope: affected | all | [project-name]
  checks: lint | test | build | all
  fix: true | false
```

## Pipeline

1. **LINT** - ESLint rules, TypeScript strict checks, module boundaries
2. **TEST** - Jest unit tests, coverage thresholds, snapshots
3. **BUILD** - TypeScript compilation, Angular AOT, bundle generation

## Output Format

```markdown
## QA Validation Report

### Results
| Check | Status | Details |
|-------|--------|---------|
| Lint  | PASS/FAIL | [errors] |
| Test  | PASS/FAIL | [passed/failed] |
| Build | PASS/FAIL | [warnings] |

### Status: PASS/FAIL
```

## Pre-Commit Checklist

- `npx nx affected -t lint --base=origin/[base]` passes
- `npx nx affected -t test --base=origin/[base]` passes
- `npx nx affected -t build --base=origin/[base] --exclude=<excluded>` passes (omit `--exclude` when `nenhum`/empty)
