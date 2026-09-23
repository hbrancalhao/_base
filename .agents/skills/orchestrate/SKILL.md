---
name: orchestrate
description: Coordinate multiple WORK tasks through parallel analysis and developer PRD creation. Use for "$orchestrate" requests.
---

# Multi-task orchestration workflow

1. Extract each `WORK-xxxx` and its description, classify it as bug, enhancement, or feature, and show the table for confirmation.
2. After confirmation, invoke `orchestrator`. It must delegate independent analyses in parallel using `bug-investigator`, `enhancement-analyst`, or the built-in explorer plus architecture analysis.
3. Include `.agent/Prompts/_context/tech_stack.md`, `critical_rules.md`, and `doc_references.md` in every subagent task.
4. Delegate one `prd-writer` per analyzed task in parallel. Each result is a `DEV_PRD_WORK_XXXX.md` with `status: aguardando-review`.
5. Present created PRDs and wait for human approval before `$spec`; never implement directly from this workflow.
