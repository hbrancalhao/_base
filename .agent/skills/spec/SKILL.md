---
name: spec
description: Convert approved developer PRDs into precise executable SPEC files and manage their lifecycle. Use for "$spec" requests.
---

# Specification workflow

1. Find `DEV_PRD_WORK_*.md` under `.agent/Tasks/` and accept only frontmatter `status: aprovado`.
2. Show the approved PRDs and ask for confirmation before generating specs.
3. Before spawning, resolve each PRD `base` yourself from the row of its work type (`bug` → bugfix; `enhancement` and `feature` → feature; release or hotfix when the PRD or task declares it) in "Base das PRs" of `.agent/System/project_profile.md` §3 (a legacy single-value profile counts for feature only); when the row is empty or the profile is missing, ask the user, never infer, and pass the resolved `base` in the prompt. Then spawn one `spec-writer` per approved PRD in parallel; it must verify paths and write `SPEC_WORK_XXXX.md` with `status: pending`.
4. Review every resulting spec for valid paths, dependency order, direct imports, testing instructions, and complete frontmatter (`base` is the one resolved in step 3).
5. For `$spec cleanup`, show the done specs and matching PRDs first; delete only after explicit confirmation.
