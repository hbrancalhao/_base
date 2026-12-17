---
name: task-team
description: Implement multiple independent pending SPEC files with coordinated subagents and final quality gates. Use for "$task-team" requests.
---

# Multi-spec implementation workflow

1. List selected pending `SPEC_WORK_*.md`; use `$task` when exactly one is selected.
2. Read every selected spec and map overlapping paths. Sequence conflicts instead of allowing concurrent edits to the same file. Use one `base` for the whole sprint: specs with different `base` values run as separate sprints.
3. Spawn one `implementer` per independent spec with its full spec and context pack. Use isolated worktrees when the client supports them. The affected build excludes the projects listed in "Projetos fora do build afetado" of `.agent/System/project_profile.md` §2 (`--exclude`; omit when `nenhum` or empty), while lint and test run without exclusion (implementer and `qa-runner` apply it).
4. Wait for every agent. Then `git fetch origin [base]`, create a sprint branch (`<type>/sprint-WORK-XXXX-WORK-YYYY`, `<type>` per the branch naming rule of `.agent/SOPs/git_commit_instructions.md`) from `origin/[base]` (never from the local base), and merge each implementer branch into it in dependency order, resolving only trivial integration conflicts. Return logic conflicts to the responsible implementer. The lead never merges into the base: it only receives the sprint through the PR.
5. Run one aggregate `qa-runner` pass against `origin/[base]` and one `code-reviewer` pass over `git diff origin/[base]...HEAD` on the sprint branch. Mark done only the integrated and approved specs when both gates pass, record `blocked` on the ones left out, and commit that status change on the sprint branch only when the spec is tracked (`git check-ignore -q <spec>`: exit 0 means ignored); when it is ignored, just update the file. Never `git add -f`.
6. Close by pointing to `$pr` to open the PR from the sprint branch to `[base]`.
