# Debug Workflow

Systematically investigate and fix issues.

## Arguments

`$ARGUMENTS` - Error message, stack trace, or issue description

## Workflow

### Phase 1: Gather Context

1. **Search for error** in codebase:
   ```bash
   # Search for error message
   grep -r "error message" --include="*.ts"

   # Find related files
   git log --oneline -10 -- "path/to/file"
   ```

2. **Check recent changes**:
   ```bash
   git diff HEAD~5 --stat
   git log --oneline -10
   ```

3. **Identify affected components**:
   - Which lib/app is affected?
   - What's the call chain?
   - Are there related tests?

### Phase 2: Analyze

Spawne o `bug-investigator` (opus via frontmatter) para análise profunda:

```
Task tool:
  subagent_type: bug-investigator
  description: "Investigate issue"
  prompt: |
    Investigate this issue:
    $ARGUMENTS

    Context pack — leia em UM batch antes de qualquer coisa:
    .agent/Prompts/_context/tech_stack.md, .agent/Prompts/_context/critical_rules.md, .agent/Prompts/_context/doc_references.md

    Analyze:
    1. Root cause identification
    2. Affected files and components
    3. Potential fixes (ranked by risk)
    4. Similar past issues (if any)

    Return structured analysis.
```

### Phase 3: Investigate

1. **Read relevant files**:
   - Component/service with the bug
   - Related tests (if they exist)
   - Interfaces/types involved

2. **Check for patterns**:
   - Is this a known issue pattern?
   - Are there similar implementations that work?

3. **Trace the flow**:
   - Input → Processing → Output
   - Where does it break?

### Phase 4: Fix

You do not write the fix: `implementer` writes it and you review it (maintainer decision).

Investigation may run on a dirty tree, but before the first edit `git status --porcelain -uall -- ':(top,exclude).claude/agent-memory' ':(top,exclude).agent/Tasks' ':(top,exclude).agent/Plans'` must print nothing (the excluded paths hold agent memory, PRDs, specs, and plans; the fix never edits them). If it does, stop and ask the user to commit or set aside their work: never stash or discard it. Also, with no exclusion, `git diff --cached --quiet` must succeed and `git status` must show no merge, rebase, cherry-pick, or revert in progress; otherwise stop and ask before the first edit, without touching the stage. If the fix needs to edit a tracked file under one of the excluded paths, stop and ask: the flow's commit leaves it out. On a resumed session, if the user confirms the loose changes are the interrupted fix, continue without requiring a commit, hand them to `implementer` as part of it, and send them all through the gates. On a resend, the loose changes are the implementer's own. In both cases, fill in `## Current state` in the prompt: `implementer` does not see the earlier attempt.

1. **Resolve `[base]`** (the row of the task type in "Base das PRs" of `.agent/System/project_profile.md` §3; if empty, ask) and run `git fetch origin [base]`.

2. **Spawn ONE `implementer`** to write the fix. The `implementer` does not have your conversation context: include the full diagnosis in the prompt, and repeat the request to leave changes uncommitted and unstaged in every resend.

   ````
   Task tool:
     subagent_type: implementer
     description: "Fix diagnosed bug"
     prompt: |
       There is no spec; this prompt defines the scope.

       Context pack — read in ONE batch before anything else:
       .agent/Prompts/_context/tech_stack.md, .agent/Prompts/_context/critical_rules.md, .agent/Prompts/_context/doc_references.md

       ## Diagnosis
       - Error message: $ARGUMENTS
       - Root cause: [root cause]
       - Affected files: [affected files]
       - Chosen fix: [chosen fix]

       ## Base
       [base] = [resolved branch name, without origin/]

       ## Current state
       [Only on a resend or a resumed session; on the first spawn, delete this section.]
       The working tree already holds an earlier attempt at this fix. Continue from it:
       - Loose files: [output of the Phase 4 `git status --porcelain -uall` command]
       - QA report: [`qa-runner` report, or "none"]
       - Findings: [critical/high findings of the review, or "none"]
       - Revert: [paths, and the part of each, that the fix no longer needs, or "nothing"]
       Undo only what "Revert" lists: edit the file, run `git restore -- <path>` when the whole tracked file is listed, or delete a listed new file. Never run `git stash`, `git reset --hard`, `git clean`, or `git checkout .`. Keep the other loose changes, except where the fix itself has to change them.

       ## Requirements
       1. Implement the minimal fix — change only what's necessary and do not refactor unrelated code.
       2. Do not edit `.claude/agent-memory`, `.agent/Tasks`, or `.agent/Plans`. If the fix needs a tracked file under one of those paths, return `BLOCKED on /debug:` (the lead asks the user).
       3. Add a regression test:
          ```typescript
          it('should handle [edge case that caused bug]', () => {
            // Arrange: Set up the failing condition
            // Act: Trigger the bug scenario
            // Assert: Verify correct behavior
          });
          ```
       4. Document (before the gates, so they cover these changes too):
          - Add a comment if the fix is non-obvious:
            ```typescript
            // FIXME(TICKET-XXX): Workaround for [issue]
            // Remove when [condition] is fixed
            ```
          - Update docs if behavior changed
       5. Validate:
          ```bash
          git fetch origin [base]
          npx nx affected -t lint test --base=origin/[base]
          # also run the command of "Checagem de tipos (afetado)" in .agent/System/project_profile.md §2, if configured
          npx nx affected -t build --base=origin/[base] --exclude=<excluded>
          # <excluded>: "Projetos fora do build afetado" in .agent/System/project_profile.md §2; omit --exclude when "nenhum" or empty
          ```
       6. Leave all changes uncommitted and unstaged.
       7. Report the changed files, what you reverted, and the validation result.
   ````

   Handle the return using the same rules as `/task`:
   - If `implementer` fails validation twice: escalate following the `/task` rule (`.claude/commands/task.md`, Phase 2), attaching the error history.
   - If `implementer` returns `BLOCKED on /debug:` (`.claude/agents/implementer.md`, "Blocked Protocol"), follow by the stated cause:
     - Validation that keeps failing: counts as a validation failure and follows the escalation rule above.
     - Wrong or incomplete diagnosis: fix it, list under "Revert" what the wrong diagnosis left behind, and resend, without counting as a validation failure.
     - Missing decision or information (including when the fix needs a tracked file under an excluded path): ask the user and resend with the answer, without counting as a validation failure.
     - In all three cases, do not run the gates and do not commit.

3. **Gates** (before any commit):
   - Run `qa-runner` against `origin/[base]` in every case:
     ```
     Task tool:
       subagent_type: qa-runner
       description: "QA debug fix"
       prompt: |
         Run the affected pipeline against base origin/[base].
         Report failures per project. Do not fix anything.
     ```
   - With QA green, measure the whole fix diff. The commit does not exist yet, so `origin/[base]...HEAD` would miss it:
     ```bash
     # one block: the variable does not survive between shell calls
     cd "$(git rev-parse --show-toplevel)"   # in a subdirectory, ls-files -o lists only that subdirectory
     merge_base=$(git merge-base origin/[base] HEAD)
     [ -n "$merge_base" ] || { echo "merge-base failed: stop, do not measure" >&2; exit 1; }
     git diff --shortstat "$merge_base"                           # committed and uncommitted
     git ls-files -o --exclude-standard                           # new untracked files: --shortstat skips them
     git ls-files -o --exclude-standard -z | xargs -0 cat | wc -l # their lines, added to the total
     echo "merge-base: $merge_base"
     ```
   - Review against `.agent/Prompts/_context/critical_rules.md`:
     - Diff up to ~300 lines: you review it inline (maintainer decision)
     - Larger: spawn `code-reviewer` with `git diff <merge-base printed above>` plus the new untracked files, as in `/review`
   - QA failure or critical/high finding: send it back to `implementer` with the report and findings in `## Current state` (keeping changes uncommitted and unstaged), and repeat the gates
   - Any other edit after the review, whatever its reason or severity, repeats them too

### Phase 5: Commit

Only after the gates pass.

1. **Check the tree** (the Phase 4 `git status`) against what was reviewed. Undo only artifacts that the flow's commands generated; for any other difference, stop and ask.

2. **Stage only the reviewed uncommitted files and commit with context** (the lead owns the commit; run from the repository root):
   ```bash
   # one block: the variables do not survive between shell calls
   git reset -q                            # empties the stage, keeps the files
   # case-only rename with core.ignorecase=true: run git mv <old> <new> here, one file at a time; git add alone loses it
   git add -- <reviewed files> || exit 1   # new, changed and removed; for a rename, the old and the new path
   # ignorecase=false makes a lost case-only rename show up as ??
   tree=$(git -c core.ignorecase=false status --porcelain -uall -- ':(top,exclude).claude/agent-memory' ':(top,exclude).agent/Tasks' ':(top,exclude).agent/Plans') || exit 1
   loose=$(printf '%s\n' "$tree" | grep '^.[^ ]')   # anything not fully staged
   [ -z "$loose" ] || { printf 'incomplete stage: stop, do not commit\n%s\n' "$loose" >&2; exit 1; }
   git diff --cached --name-status         # only reviewed files, none under the excluded paths
   ```
   If the block stops, do not commit. For a reviewed file missing from `<reviewed files>` (a new file, the old path of a rename), add it and run the whole block again. For a `??` path that differs only in case from a tracked one, add the `git mv` line and run the whole block again. For anything that was not reviewed, stop and ask, as in step 1.

   `<reviewed files>` are only the reviewed files that are still uncommitted (the reviewed diff starts at the merge-base and may include earlier commits on the branch, which do not appear here). The Phase 4 excluded paths (`.claude/agent-memory`, `.agent/Tasks`, `.agent/Plans`) stay out of the commit.
   ```
   fix(scope): brief description

   Root cause: [what was wrong]
   Fix: [what was changed]
   ```

## Output Format

After investigation, provide:

1. **Root Cause**: Clear explanation of why the bug occurs
2. **Affected Files**: List of files involved
3. **Fix Applied**: What was changed
4. **Test Added**: Description of regression test
5. **Validation**: Results of lint/test/type check/build and of the gates (`qa-runner`; lead or `code-reviewer` verdict)
6. **Left loose**: changes under the excluded paths, if any
