<!-- Adaptado para o catálogo dos bots em 2026-12-04. Fonte original: borghei/Claude-Skills/data-analytics (8af464d, MIT + Commons Clause). -->

# Scripts, Review an Existing Dashboard, Integration Points

## Scripts

All four read your files, use only the standard library, support `--format text|json` (`--json` still works) and `--input` as an alias of `--definitions`.

```bash
python3 scripts/kpi_tracker.py --definitions assets/flawed_kpis.json --data assets/sales.csv
python3 scripts/metric_validator.py --definitions assets/flawed_metrics.json --strict
python3 scripts/dashboard_spec_generator.py --definitions assets/sample_dashboard_kpis.json --title "Sales Dashboard" --layout 3-column --format json
```

Real output of the first command (excerpt):

```
Read 8 data rows, 4 KPI definitions.
GREEN 0  YELLOW 0  RED 3  ERROR 1  NO_TARGET 0

[RED] Monthly Revenue: sum(revenue) = 102,000.00  target 900,000.00 (-88.7%)  [8/8 rows used]
        fix: Monthly Revenue: 102,000.00 is below the 90% line (810,000.00); raise it by 798,000.00 to hit target 900,000.00
[ERROR] Refund Rate: column 'refund_rate' not in data
        fix: use one of the data columns: order_id, region, response_hours, revenue

FIX 4 KPI(s)
```

| Tool | Purpose | Key flags |
|------|---------|-----------|
| `kpi_tracker.py` | Aggregate a column per KPI (sum, mean, count, count_distinct, min, max, median), compare to target, report rows used/skipped | `--definitions`, `--data` (.csv/.json) |
| `metric_validator.py` | Check required fields, names, aggregation, threshold order/range, formula vs aggregation, duplicates | `--definitions`, `--strict` |
| `dashboard_spec_generator.py` | Rule-based chart type, grid position and filters per KPI (chart_hint overrides) | `--definitions`, `--title`, `--layout 2-column/3-column` |
| `dashboard_reviewer.py` | Review an existing dashboard spec (tiles, definitions, charts) | positional spec JSON, `--max-tiles` |

### RAG rule (kpi_tracker)

`warning_pct` (default 0.9) and `critical_pct` (default 0.8) are tolerance heuristics, set per KPI. Higher is better: GREEN at or above `target x warning_pct`, YELLOW at or above `target x critical_pct`, else RED. Lower is better: GREEN at or below `target / warning_pct`, YELLOW at or below `target / critical_pct`, else RED. Missing columns and non-numeric cells are reported, never scored as zero.

### Exit codes

| Code | Meaning |
|------|---------|
| 0 | Clean: all KPIs GREEN / no validation issues / spec generated |
| 1 | Findings: any KPI YELLOW, RED or ERROR; any validator error or warning |
| 2 | Unusable input: missing/unreadable file, wrong shape, empty array (one-line message on stderr) |

Sample inputs live in `assets/` (`sample_*` exit 0, `flawed_*` exit 1, `malformed_*` exit 2); `assets/contract.json` lists the runs.

## Review an Existing Dashboard

`dashboard_spec_generator.py` designs a new dashboard from KPI definitions. `dashboard_reviewer.py` is the other direction: it reads a dashboard that already exists, described as a spec JSON, and flags what will make people ignore or misread it. Different input, different job; use the generator first, the reviewer before launch and at each quarterly review.

Spec fields: `title`, `audience`, `decision`, `refresh`, and `tiles` (each with `metric`, `definition`, `chart_type`, `has_target`, `comparison_period`, `filters`, `refresh`; optional `slices`, `dual_axis`, `three_d`, `axis_starts_at_zero`).

```bash
python3 scripts/dashboard_reviewer.py assets/flawed_dashboard_review.json
```

Real output (excerpt, exit 1):

```
Read dashboard 'Everything Board': 9 tiles from assets/flawed_dashboard_review.json.
  missing: tile 7 'Leads': axis_starts_at_zero not stated for a bar chart, truncation not checked

3. [high] dashboard: KPI_OVERLOAD
   Problem: 9 tiles (limit 8); beyond the limit: Tickets
   Fix:     cut to 8 or move Tickets to a drill-down page

9. [high] tiles 1, 2: DUPLICATE_METRIC_DIFFERENT_DEFINITION
   Problem: 'Revenue' appears 2 times with different definitions: tile 1 says 'SUM(invoice_amount)'; tile 2 says 'SUM(invoice_amount) - SUM(refunds)'
   Fix:     keep one definition of 'Revenue' in the semantic layer and point every tile at it, or rename the variants

FIX 14 issue(s)
```

Checks: no stated audience or decision; more than 8 tiles; tile with no definition, `has_target: false`, or no comparison period; pie or donut over 5 slices; dual-axis; 3D; bar or column axis not starting at zero; same metric name with different definitions; no refresh cadence. Facts the spec does not state (slice count, axis start, target) are listed as missing, never assumed. All limits are internal heuristics; change the tile limit with `--max-tiles`.

## Anti-Patterns: The Most Damaging Mistakes

### Metric Sprawl
**Mistake:** Putting 15 tiles on one page so every stakeholder finds "their" number. Readers stop scanning and the decision the page was for is never made. Cap at 8 and push the rest to drill-downs.

### Two Definitions, One Name
**Mistake:** Showing "Revenue" gross on one tile and net of refunds on another. Two numbers for one name destroys trust faster than any outage. Define each metric once in the semantic layer.

### Numbers Without a Yardstick
**Mistake:** Tiles with no target and no comparison period. A figure alone cannot be good or bad. Add a target and a prior-period comparison to every tile, or mark it context-only.

## Troubleshooting

| Problem | Likely Cause | Resolution |
|---------|-------------|------------|
| Dashboard loads slowly (> 5 s) | Too many visualizations or live-connection queries hitting raw tables | Reduce widgets to 5-8 per page; switch to extracts or materialized views for heavy dashboards |
| KPI values differ between dashboard and source query | Dashboard applies additional filters, currency conversion, or calculated fields not in the semantic layer | Centralize all metric logic in the semantic layer; remove dashboard-level computed fields |
| RAG thresholds trigger false alerts | Warning/critical percentages are miscalibrated for seasonal patterns | Adjust thresholds per season or use rolling baselines; validate with `metric_validator.py --strict` |
| Stakeholders ignore dashboards | Dashboard answers the wrong questions or lacks actionable context | Redesign using the Situation-Complication-Resolution storytelling framework; add annotations and targets |
| Row-level security hides data unexpectedly | Security rules are too broad or user-role mapping is incorrect | Audit RLS rules; test with a sample user from each role; log filtered row counts |
| Scheduled report emails land in spam | Large PDF attachments or sender reputation issues | Reduce attachment size; switch to embedded links; work with IT to whitelist the sender domain |
| `metric_validator.py` reports formula-aggregation mismatch | The `formula` field (e.g., "SUM(...)") does not match the declared `aggregation` | Align the two fields; the aggregation field drives the tool while the formula documents intent |

## Success Criteria

- Dashboard load time is under 5 seconds for 95% of page views.
- KPI definitions pass `metric_validator.py --strict` with zero errors before production deployment.
- Executive dashboards follow the visual hierarchy: summary cards at top-left, trends in the middle, detail tables at the bottom.
- Every KPI has a defined owner, target, and RAG thresholds documented in the definitions file.
- Self-service BI adoption reaches Level 2 (Explorers) for at least 60% of target users within 90 days.
- Scheduled reports are delivered within 15 minutes of the configured schedule window.
- Data storytelling follows the What / So What / Now What structure with quantified impact in every insight.

## Scope & Limitations

**In scope:** Dashboard design and layout, KPI framework definition, report automation patterns, data storytelling, self-service BI enablement, row-level security configuration, and visualization best practices.

**Out of scope:** Data warehouse infrastructure, ETL/ELT pipeline development, raw data ingestion, machine learning model building, and BI tool installation or licensing.

**Limitations:** The Python tools (`kpi_tracker.py`, `dashboard_spec_generator.py`, `metric_validator.py`, `dashboard_reviewer.py`) operate on local JSON and CSV files only -- they do not connect to live databases or BI platforms. All scripts use the Python standard library with no external dependencies. `dashboard_reviewer.py` judges only what the spec states: it cannot see the rendered dashboard, colours or layout. Dashboard specifications are platform-agnostic and require manual translation to specific BI tools (Tableau, Power BI, Looker, etc.).

## Integration Points

- **Analytics Engineer** (see `analytics-engineer` in the Assistant catalog): Provides the mart models and semantic-layer metrics that dashboards consume; schema changes require dashboard updates.
- **Data Analyst** (`data-analytics/data-analyst`): Creates ad-hoc analyses that may evolve into repeatable dashboards; shares visualization standards.
- **Product Team** (`product-team/`): Defines product KPIs and user-facing analytics requirements.
- **C-Level Advisor** (`c-level-advisor/`): Executive dashboards translate strategic objectives into measurable KPIs.
- **Finance** (`finance/`): Financial KPIs (MRR, CAC, LTV) require alignment between BI dashboards and finance team definitions.
