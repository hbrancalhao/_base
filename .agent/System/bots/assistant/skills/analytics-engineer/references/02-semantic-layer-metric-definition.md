<!-- Adaptado para o catálogo dos bots em 2026-12-04. Fonte original: borghei/Claude-Skills/data-analytics (8af464d, MIT + Commons Clause). -->

# Semantic-Layer Metric Definition, Useful Macros, Integration Points

## Semantic-Layer Metric Definition

```yaml
# models/marts/core/_core__metrics.yml
metrics:
  - name: revenue
    label: Total Revenue
    model: ref('fct_orders')
    calculation_method: sum
    expression: total_amount
    timestamp: order_date
    time_grains: [day, week, month, quarter, year]
    dimensions: [customer_tier, product_category, store_region]
    filters:
      - field: is_cancelled
        operator: '='
        value: 'false'

  - name: average_order_value
    label: Average Order Value
    model: ref('fct_orders')
    calculation_method: average
    expression: total_amount
    timestamp: order_date
    time_grains: [day, week, month]
```

## Useful Macros

```sql
-- macros/cents_to_dollars.sql
{% macro cents_to_dollars(column_name) %}
    ({{ column_name }} / 100.0)::decimal(18,2)
{% endmacro %}

-- macros/get_incremental_filter.sql
{% macro get_incremental_filter(column_name, lookback_days=3) %}
    {% if is_incremental() %}
        WHERE {{ column_name }} >= (
            SELECT DATEADD(day, -{{ lookback_days }}, MAX({{ column_name }}))
            FROM {{ this }}
        )
    {% endif %}
{% endmacro %}
```

## CI/CD: Slim CI for Pull Requests

```bash
# Only run modified models and their downstream dependents
dbt run  --select state:modified+ --defer --state ./target-base
dbt test --select state:modified+ --defer --state ./target-base
```

For full CI/CD pipeline configuration, see `REFERENCE.md`.

## Reference Materials

- `REFERENCE.md` -- Extended patterns: source config, custom tests, CI/CD workflows, exposures, documentation templates
- `references/modeling_patterns.md` -- Data modeling best practices
- `references/dbt_style_guide.md` -- SQL and dbt conventions
- `references/testing_guide.md` -- Testing strategies
- `references/optimization.md` -- Performance tuning

## Scripts

Run from this skill folder. The tools read dbt artifacts (`dbt compile` writes `target/manifest.json`, `dbt docs generate` writes `target/catalog.json`) and never query the warehouse.

```bash
python3 scripts/quality_scorer.py --model stg_orders --manifest assets/manifest_flawed.json
python3 scripts/impact_analyzer.py --model fct_orders --manifest assets/manifest_flawed.json
python3 scripts/schema_diff.py --source assets/catalog_prod.json --target assets/catalog_dev_flawed.json
python3 scripts/doc_generator.py --model stg_orders --manifest assets/manifest_sound.json --catalog assets/catalog_prod.json
```

Real output of the first command (exit 1):

```
Model stg_orders: read 0 tests; score 0/100 (internal heuristic)
- [staging-no-join] -30: join customers c on c.id=o.cid
    Fix: move the join into an `int_` model; keep `stg_` one-to-one with its source
- [staging-no-aggregation] -30: group by 1
    Fix: move the aggregation into an `int_` or mart model
...
FIX 5 issue(s)
```

### Exit codes

All four tools: `0` clean, `1` findings to act on, `2` unusable input (missing or malformed file, no model nodes, unknown model; one line on stderr, no traceback). `--format json` is supported by all (`doc_generator.py` also takes `--format markdown|text`); `--json` stays as an alias where it existed.

| Tool | Exit 1 when |
|------|-------------|
| `quality_scorer.py` | any convention finding (missing descriptions or tests, staging JOIN/GROUP BY, mart reading a source) |
| `impact_analyzer.py` | the model has a downstream exposure (dashboard/app) |
| `schema_diff.py` | a model or column is dropped, or a column type changes (added models/columns alone exit 0) |
| `doc_generator.py` | the page was written but the model or a column lacks a description |

## Tool Reference

| Tool | Purpose | Key Flags |
|------|---------|-----------|
| `impact_analyzer.py` | Trace downstream models, tests and exposures via BFS on the manifest `child_map` | `--model`, `--manifest`, `--format` |
| `schema_diff.py` | Compare two catalog.json files: dropped/added models and columns, type changes | `--source`, `--target`, `--format` |
| `doc_generator.py` | Markdown page with dependencies, column dictionary, tests; types come from the catalog when present | `--model`, `--manifest`, `--catalog`, `--format` |
| `quality_scorer.py` | Findings with evidence and a fix per rule; the 0-100 score is an internal heuristic (penalties shown), not a benchmark | `--model`, `--manifest`, `--format` |
| `dbt_common.py` | Shared helper module, not a command | n/a |

Samples live in `assets/` (`manifest_sound.json`, `manifest_flawed.json`, `manifest_malformed.json`, `catalog_*.json`) and drive `assets/contract.json`.

## Troubleshooting

| Problem | Likely Cause | Resolution |
|---------|-------------|------------|
| `dbt build` fails with "relation does not exist" | Upstream model was not run or materialization changed | Run `dbt build --select +<model>` to build the full upstream chain |
| Incremental model produces duplicates | `unique_key` does not match the actual grain | Verify the `unique_key` config matches the primary key columns; run a full refresh with `--full-refresh` |
| Test failures on `not_null` after deployment | Source data introduced unexpected NULLs in a previously clean column | Add a staging-layer `COALESCE` or adjust the test to `warn` severity while investigating upstream |
| Schema drift detected by `schema_diff.py` | Upstream source changed column types or removed columns | Coordinate with the data engineering team; update staging model casts and regenerate documentation |
| Semantic-layer metric values differ from dashboard | Dashboard applies its own filters or calculations outside the semantic layer | Move all calculation logic into the semantic layer; audit dashboard-level computed fields |
| Slow `dbt run` on large incremental models | Lookback window is too wide or partition pruning is not engaged | Narrow the incremental filter, verify `partition_by` config, and check warehouse query plan |
| `quality_scorer.py` reports low score despite good coverage | Staging model contains JOINs or GROUP BY operations triggering layer-violation penalties | Refactor aggregation logic into intermediate or mart models; keep staging models as thin wrappers |

## Success Criteria

- All dbt models pass `dbt build` with a 100% test pass rate before merging to production.
- Every model has a YAML description and at least one test per primary key (`unique` + `not_null`).
- Incremental models process new data in under 5 minutes for tables up to 100M rows.
- Schema drift between prod and dev environments is detected and reviewed before each release.
- `quality_scorer.py` exits 0 (no findings) for every mart model.
- Downstream dashboards refresh within SLA (< 5 s load time) after transformation runs complete.
- Semantic-layer metrics are the single source of truth -- no ad-hoc metric calculations exist in BI tools.

## Scope & Limitations

**In scope:** dbt project design, dimensional modeling (Kimball methodology), SQL transformation logic, data testing, semantic-layer metric definition, CI/CD for dbt, and warehouse query optimization.

**Out of scope:** Raw data ingestion and extraction (ELT/ETL orchestration tools like Fivetran or Airbyte), data infrastructure provisioning, BI tool configuration beyond semantic-layer integration, and real-time streaming pipelines.

**Limitations:** The Python tools operate on dbt manifest/catalog JSON artifacts and do not query the warehouse directly. Scoring heuristics in `quality_scorer.py` use rule-based deductions that may not cover every project convention. All scripts use the Python standard library only -- no external dependencies required.

## Integration Points

- **Data Engineer** (`engineering/senior-data-engineer`): Coordinates on source table contracts, ingestion SLAs, and schema change notifications.
- **Business Intelligence** (`data-analytics/business-intelligence`): Consumes mart models and semantic-layer metrics; dashboard specs reference model outputs.
- **Data Analyst** (`data-analytics/data-analyst`): Writes ad-hoc queries against mart models; reports data quality issues back to the analytics engineer.
- **MLOps Engineer** (`data-analytics/ml-ops-engineer`): Feature engineering pipelines may depend on intermediate or mart models as upstream inputs.
- **CI/CD Workflows** (`templates/`): Slim CI patterns (`state:modified+`) integrate into GitHub Actions or similar runners for automated PR validation.
