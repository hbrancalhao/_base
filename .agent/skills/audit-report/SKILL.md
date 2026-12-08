---
name: audit-report
description: Produce the AI-Guard report by running performance, security, and architecture audits in parallel. Use for "$audit-report" or a requested comprehensive audit.
---

# AI-Guard complete report

Accept `affected` (default), `all`, `lib:<name>`, or `feature:<name>`.

1. Spawn `performance-auditor`, `security-auditor`, and `architecture-reviewer` in parallel. Give every agent the same scope and require the shared context pack.
2. Wait for all reports and consolidate counts by severity without hiding any critical or high finding.
3. Save the complete report to `.agent/Tasks/audit-reports/YYYY-MM-DD-audit-report.md`.
4. Return the report location, the five most urgent findings, release-blocking status, and remediation grouped as critical, high, then backlog.
5. This workflow reports findings only; route fixes to `$task` or a new approved spec.
