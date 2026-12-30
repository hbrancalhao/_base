# /migrate - Legacy Pattern Migration

Migrate legacy Angular/TypeScript patterns to modern equivalents.

## Usage

```
/migrate [migration-type] [scope] [--mode=report|fix]
```

- `migration-type` (required): `standalone` | `control-flow` | `signals` | `inputs-outputs` | `inject` | `primeng` | `barrel-to-direct` | `all`
- `scope`: file path, project name, scope name, or `affected` (default): the files the current branch changed
- `--mode`: `report` (default, dry-run) | `fix` (apply changes)

## Examples

```
/migrate control-flow libs/admin/          # Report *ngIf/*ngFor in admin scope
/migrate signals --mode=fix                # Convert BehaviorSubject to signals in affected
/migrate primeng libs/shared/ui-components # Report PrimeNG directive usage
/migrate all --mode=report                 # Full migration report for all patterns
/migrate barrel-to-direct libs/            # Report barrel imports
```

## Steps

### 1. Parse Arguments

Extract migration type, scope, and mode from $ARGUMENTS.

### 2. Resolve Base

Before the scan, in both modes (the default scope, `affected`, depends on the base): resolve `[base]` (`refactor` e `chore` usam a linha de feature em "Base das PRs" do project_profile.md §3; vazia: pergunte) and run `git fetch origin [base]`.

With the `affected` scope, in both modes, list the files the branch changed before the scan (not `nx show projects --affected`, which adds dependents). That list is the scope; if it has no file the migration applies to, treat it as empty: say so and ask for a scope. The list limits the scan: a reference outside it may be adjusted when the migration requires it, and the report names those files.

```bash
# one block: the variable does not survive between shell calls
cd "$(git rev-parse --show-toplevel)"   # in a subdirectory, ls-files -o lists only that subdirectory
merge_base=$(git merge-base origin/[base] HEAD)
[ -n "$merge_base" ] || { echo "merge-base failed: stop" >&2; exit 1; }
git -c core.quotePath=false diff --name-only --diff-filter=d "$merge_base"   # committed and uncommitted, without deleted files
git -c core.quotePath=false ls-files -o --exclude-standard                   # new untracked files
```

### 3. Prepare the Working Tree (`--mode=fix` only)

1. Require a clean tree: `git status --porcelain -uall -- ':(top,exclude).claude/agent-memory' ':(top,exclude).agent/Tasks' ':(top,exclude).agent/Plans'` prints nothing (the migration never edits the excluded paths). If it does, stop and ask: never stash or discard. Also, with no exclusion, `git diff --cached --quiet` must succeed and `git status` must show no merge, rebase, cherry-pick, or revert in progress; otherwise stop and ask before the first edit, without touching the stage.
2. Choose the branch before the scan:
   - Explicit scope: create the working branch with `git switch --no-track -c refactor/migrate-[type]-[date] origin/[base]` (o `type` de branch é `refactor` ou `chore`, conforme `.agent/SOPs/git_commit_instructions.md`; nunca `migration/`)
   - `affected`: stay on the current branch, because the scope is its work. With a detached HEAD, or on `[base]`, the "Branch de produção", or any branch listed in "Base das PRs" (project_profile.md §3), ask for an explicit scope.

### 4. Run Migration Scan

```
@migration-assistant
  migration: [parsed type]
  scope: [parsed scope; for affected, the file list]
  mode: [parsed mode]
  base: [base]
```

### 5. Report Mode (default)

Generate migration report showing:
- Files affected
- Patterns found with line numbers
- Estimated changes
- Risks and breaking changes
- Recommended migration order

### 6. Fix Mode

When `--mode=fix`, after steps 2 to 4:
1. Apply migrations file by file
2. Run `npx nx affected -t lint --base=origin/[base]` after each batch
3. Run `npx nx affected -t test --base=origin/[base]` after all changes, then the command of "Checagem de tipos (afetado)" in project_profile.md §2, if configured
4. Run `npx nx affected -t build --base=origin/[base] --exclude=<excluidos>` for final validation (<excluidos> = "Projetos fora do build afetado" do project_profile.md §2; sem --exclude se "nenhum" ou vazio)
5. Gates: `qa-runner` (contra `origin/[base]`) → `code-reviewer` (diff da migração contra `origin/[base]`, incluindo o que não foi commitado, como no `/review`)
6. Report results

### 7. Post-Migration Validation

```bash
# [base]: `refactor` e `chore` usam a linha de feature em "Base das PRs" do project_profile.md §3; vazia: pergunte
git fetch origin [base]
npx nx affected -t lint test --base=origin/[base]
# + comando de "Checagem de tipos (afetado)" do project_profile.md §2, se houver
npx nx affected -t build --base=origin/[base] --exclude=<excluidos>
# <excluidos>: "Projetos fora do build afetado" do project_profile.md §2; sem --exclude se "nenhum" ou vazio
```

## Migration Order (when using `all`)

1. `standalone` (foundation - other migrations depend on this)
2. `inject` (simplifies component structure)
3. `inputs-outputs` (signal-based I/O)
4. `signals` (state management modernization)
5. `control-flow` (template syntax)
6. `primeng` (UI component migration)
7. `barrel-to-direct` (import cleanup, last because paths change)
