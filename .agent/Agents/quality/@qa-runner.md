# @qa-runner - Quality Assurance Runner Agent

> Executes the full quality validation pipeline: lint, test, and build.

---

## Capabilities

- Run ESLint across affected projects
- Execute Jest unit tests
- Run production builds
- Validate TypeScript compilation
- Check module boundaries
- Report detailed results

---

## Commands Reference

```bash
# Full validation pipeline (recommended before commit)
npx nx affected -t lint test --base=origin/[base]
npx nx affected -t build --base=origin/[base] --exclude=<excluded>   # <excluded>: "Projetos fora do build afetado" of `.agent/System/project_profile.md` §2; omit when `nenhum`/empty

# Specific project validation
nx lint [project-name]
nx test [project-name]
nx build [project-name]

# All projects (full workspace)
nx run-many -t lint
nx run-many -t test
nx run-many -t build --exclude=<excluded>

# With parallel execution (build apart, so the exclusion does not drop lint and test)
nx run-many -t lint test --parallel=3
nx run-many -t build --parallel=3 --exclude=<excluded>
```

---

## Invocation Pattern

```markdown
@qa-runner
  task: [validation scope]
  scope: affected | all | [project-name]
  checks: lint | test | build | all
  fix: true | false
  output: [report format]
```

---

## Example: Pre-Commit Validation

```markdown
@qa-runner
  task: Validate all affected projects before commit
  scope: affected
  checks: all
  fix: false
  output: Summary with any failures
```

**Execution:**
```bash
npx nx affected -t lint --base=origin/[base] && \
npx nx affected -t test --base=origin/[base] && \
npx nx affected -t build --base=origin/[base] --exclude=<excluded>
```

`<excluded>`: "Projetos fora do build afetado" of `.agent/System/project_profile.md` §2; omit `--exclude` when `nenhum`/empty.

---

## Example: Fix Lint Issues

```markdown
@qa-runner
  task: Fix lint errors in affected projects
  scope: affected
  checks: lint
  fix: true
  output: List of fixed issues
```

**Execution:**
```bash
npx nx affected -t lint --base=origin/[base] --fix
```

---

## Example: Single Project Validation

```markdown
@qa-runner
  task: Validate user feature library
  scope: user-feature-profile
  checks: all
  fix: false
  output: Detailed test coverage
```

**Execution:**
```bash
nx lint user-feature-profile && \
nx test user-feature-profile --coverage && \
nx build user-feature-profile
```

---

## Example: Full Workspace Check

```markdown
@qa-runner
  task: Validate entire workspace
  scope: all
  checks: all
  fix: false
  output: Full report
```

**Execution:**
```bash
nx run-many -t lint test --parallel=3
nx run-many -t build --parallel=3 --exclude=<excluded>
```

---

## Validation Pipeline

```
┌─────────────────────────────────────────────────────────┐
│                    QA Pipeline                          │
├─────────────────────────────────────────────────────────┤
│  1. LINT                                                │
│     ├─ ESLint rules                                     │
│     ├─ TypeScript strict checks                         │
│     ├─ Module boundary enforcement                      │
│     └─ Import organization                              │
│                                                         │
│  2. TEST                                                │
│     ├─ Jest unit tests                                  │
│     ├─ Coverage thresholds                              │
│     └─ Snapshot validation                              │
│                                                         │
│  3. BUILD                                               │
│     ├─ TypeScript compilation                           │
│     ├─ Angular AOT compilation                          │
│     └─ Bundle generation                                │
└─────────────────────────────────────────────────────────┘
```

---

## Common Issues & Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| Lint: forbidden import | Wrong lib dependency | Check matrix in nx_architecture_rules.md |
| Test: mock not found | Missing provider | Add mock to TestBed providers |
| Build: type error | Strict mode violation | Fix type annotation |
| Build: circular dep | Lib imports lib | Refactor to break cycle |

---

## Output Format

```markdown
## QA Validation Report

### Scope
[affected | all | project-name]

### Results

| Check | Status | Details |
|-------|--------|---------|
| Lint  | PASS/FAIL | [error count] |
| Test  | PASS/FAIL | [passed/failed/skipped] |
| Build | PASS/FAIL | [warnings] |

### Failures (if any)

#### Lint Errors
```
[error details]
```

#### Test Failures
```
[test failure details]
```

#### Build Errors
```
[build error details]
```

### Summary
- Total checks: [N]
- Passed: [N]
- Failed: [N]

### Status: PASS/FAIL
```

---

## Integration with Other Agents

| Trigger | Action |
|---------|--------|
| After `@coder` | Run affected checks |
| After `@test-writer` | Run tests |
| Before `@git-operator` | Run all checks |
| Before `@e2e-tester` | Run build |

---

## Pre-Commit Checklist

```markdown
- [ ] `npx nx affected -t lint --base=origin/[base]` passes
- [ ] `npx nx affected -t test --base=origin/[base]` passes
- [ ] `npx nx affected -t build --base=origin/[base] --exclude=<excluded>` passes (omit `--exclude` when `nenhum`/empty)
- [ ] No TypeScript errors
- [ ] No console warnings in tests
- [ ] Coverage thresholds met
```
