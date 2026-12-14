<!-- Adaptado para o catálogo dos bots em 2026-12-04. Fonte original: borghei/Claude-Skills/data-analytics (8af464d, MIT + Commons Clause). -->

# Success Criteria, Scope & Limitations, Integration Points

## Success Criteria

- Every analysis follows the Frame-Query-Explore-Analyze-Visualize-Deliver workflow before presenting findings.
- SQL passes `query_optimizer.py` (exit 0) before it feeds a production dashboard.
- `data_profiler.py` runs on every new export before analysis, and every remaining issue is stated as a caveat.
- Statistical tests include effect size (Cohen's d or Cramer's V) and confidence intervals, not just p-values.
- Insights are delivered in the What / So What / Now What format with quantified business impact.
- Visualizations follow the chart selection matrix and design rules (Y-axis at zero for bars, <= 7 colors, labeled axes).
- Every group difference in a report is tested before it is called real.

## Scope & Limitations

**In scope:** profiling exports for data quality, SQL review, summary reports, cohort and funnel analysis, chart choice, insight delivery.

**Out of scope:** significance tests (use `statistical-analyst`), predictive modelling (`data-scientist`), recurring dashboards and KPI systems (`business-intelligence`), pipelines and warehouse modelling (see `analytics-engineer` in the Assistant catalog).

**Limitations:** the tools read local CSV/TSV/JSON/JSONL files into memory (very large files need sampling first) and never connect to a database. `query_optimizer.py` is static analysis: it does not know table sizes, indexes or the dialect, so its findings are what to check, and `EXPLAIN` decides. Thresholds marked *heuristic* in the output (missing-value bands, 15 distinct values for a measure) are this skill's defaults, not published standards.

## Integration Points

- **Analytics Engineer** (see `analytics-engineer` in the Assistant catalog): Provides the clean mart models that analysts query; data quality issues found during analysis feed back to the analytics engineer.
- **Business Intelligence** (`data-analytics/business-intelligence`): Ad-hoc analyses that prove valuable often graduate into repeatable BI dashboards.
- **Data Scientist** (`data-analytics/data-scientist`): Complex findings requiring predictive modeling or causal inference are handed off to data science.
- **Product Team** (`product-team/`): Product managers consume funnel and cohort analyses for feature prioritization.
- **Business Growth** (`business-growth/`): Revenue and customer health analyses inform growth strategy.
