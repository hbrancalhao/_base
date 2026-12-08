---
name: plan
description: Analyze one WORK task and create a reviewable developer PRD without implementing it. Use for "$plan" requests.
---

# Single-task planning workflow

1. Extract the `WORK-xxxx` and description. Classify bug, enhancement, or feature and ask the user to confirm the classification before analysis.
2. Delegate a bug to `bug-investigator`, an enhancement to `enhancement-analyst`, and a feature to parallel codebase exploration plus architecture analysis.
3. Give every subagent the complete context pack in one batch.
4. Send the analysis to `prd-writer` to create `.agent/Tasks/DEV_PRD_WORK_XXXX.md` with `status: aguardando-review`.
5. Return the PRD path, complexity, decisions, and the next required human action: approve the PRD before `$spec`.
