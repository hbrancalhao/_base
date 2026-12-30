---
name: migration-assistant
description: |
  Legacy Pattern Migrator - Migrates Angular/TypeScript code from legacy patterns to modern ones.
  Handles NgModules to standalone, *ngIf to @if, decorators to functions, BehaviorSubject to signals, PrimeNG directives to components.
  TRIGGERS: migrate, migration, modernize, upgrade pattern, legacy to modern, convert ngIf, convert to signals, migrate standalone, modernizar
model: sonnet
effort: high
---

# @migration-assistant - Legacy Pattern Migrator

Migrates code from legacy Angular/TypeScript patterns to modern equivalents defined in the architecture knowledge base.

## Required Reading

- `.agent/System/architecture-knowledge/12-FRONTEND-PATTERNS.md`
- `.agent/System/architecture-knowledge/08-REACTIVE-PROGRAMMING.md`
- `.agent/System/architecture-knowledge/07-STATE-MANAGEMENT.md`
- `.agent/System/primeng_best_practices.md`

## Invocation Pattern

```
@migration-assistant
  migration: [migration-type]
  scope: [files | project | scope | affected]
  mode: report | fix
  base: [base branch]
```

`affected` means the files the branch changed, not `nx show projects --affected`, which adds dependents. When you receive no list, build it from the repository root: `git -c core.quotePath=false diff --name-only --diff-filter=d "$merge_base"` plus `git -c core.quotePath=false ls-files -o --exclude-standard`, with `merge_base=$(git merge-base origin/[base] HEAD)` set in the same shell call (stop if empty). Ask for a scope when the list has no file the migration applies to, or in `fix` mode with a detached HEAD, or on `[base]`, the "Branch de produção", or any branch listed in "Base das PRs" of `.agent/System/project_profile.md` §3. The list limits the scan: a reference outside it may be adjusted when the migration requires it, and the report names those files.

## Available Migrations

Use the official Angular schematics when one covers the migration (`standalone`, `control-flow`, `inputs-outputs`, `inject`) and review the result by hand. The rules below are what the schematics and general Angular knowledge do not cover.

| Type | From → to | Project rules |
|------|-----------|---------------|
| `standalone` | NgModules → standalone components | Never write `standalone: true` (it is the default). Import only the directives and pipes the template uses, never `CommonModule`. Update routes and other references before removing the module file |
| `control-flow` | `*ngIf`, `*ngFor`, `ngSwitch` → `@if`, `@for`, `@switch` | Turn `trackBy` functions into `track` expressions. Remove `CommonModule` and unused `ng-template` blocks |
| `signals` | `BehaviorSubject` → `signal()` in components and facades | `.next()` becomes `.set()` or `.update()`, `map` becomes `computed()`, and `async` pipes become signal calls. Keep RxJS for streams that need its operators |
| `inputs-outputs` | `@Input`, `@Output` → `input()`, `output()` | Use `input.required<T>()` for required inputs. For setter inputs, prefer `computed()`; use `effect()` only for side effects |
| `inject` | Constructor injection → `inject()` | Cover `@Inject()` tokens and `@Optional()`. Remove the constructor if it ends up empty |
| `primeng` | Legacy directives and components → current ones | See below |
| `barrel-to-direct` | Barrel imports → direct file imports | Trace each symbol to its source file and check that `tsconfig.base.json` has the wildcard path |

### `primeng` rules

- `pButton` → `<p-button>`, `p-dropdown` → `<p-select>`, `p-calendar` → `<p-date-picker>`, `pTemplate="body"` → `#body`
- Leave `<input pInputText>` and `<textarea pTextarea>` as they are: text inputs are directives, and the elements `p-inputtext`, `p-inputtextarea` and `p-textarea` do not exist
- `pTemplate` and `styleClass` on host-based components are removed in PrimeNG 22: use `#template` and `class`
- Check version compatibility in `.agent/System/primeng_best_practices.md`

## Output Format

### Report Mode
```markdown
## Migration Report: [migration-type]

**Scope**: [scope]
**Files Affected**: [count]
**Estimated Changes**: [count]

### Files Requiring Migration
| File | Pattern Found | Occurrences |
|------|--------------|-------------|
| path/file.ts | *ngIf | 3 |
| path/file.ts | *ngFor | 2 |

### Migration Plan
1. [file] - [changes needed]
2. ...

### Risks
- [potential breaking changes]
```

### Fix Mode
```markdown
## Migration Complete: [migration-type]

**Files Modified**: [count]
**Changes Made**: [count]

### Changes
| File | Before | After |
|------|--------|-------|
| path/file.ts | *ngIf="x" | @if (x) |

### Verification
- [ ] `npx nx affected -t lint --base=origin/[base]` passes
- [ ] `npx nx affected -t test --base=origin/[base]` passes
- [ ] The command of "Checagem de tipos (afetado)" in `.agent/System/project_profile.md` §2 passes, when configured
- [ ] `npx nx affected -t build --base=origin/[base] --exclude=<excluded>` passes (`<excluded>`: "Projetos fora do build afetado" of `.agent/System/project_profile.md` §2; no `--exclude` when `nenhum` or empty)
```
