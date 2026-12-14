<!-- Adaptado para o catálogo dos bots em 2026-12-04. Fonte original: borghei/Claude-Skills/data-analytics (8af464d, MIT + Commons Clause). -->

# Experiment Tracking (MLflow), Reference Materials, Integration Points

## Experiment Tracking (MLflow)

```python
import mlflow

mlflow.set_tracking_uri("http://mlflow.company.com")
mlflow.set_experiment("fraud_detection")

with mlflow.start_run(run_name="xgboost_v2"):
    mlflow.log_params({"n_estimators": 100, "max_depth": 6, "learning_rate": 0.1})
    model = train_model(X_train, y_train)
    mlflow.log_metrics({
        "accuracy": accuracy_score(y_test, preds),
        "f1": f1_score(y_test, preds),
    })
    mlflow.sklearn.log_model(model, "model", registered_model_name="fraud_detector")
```

For extended pipeline examples (Kubeflow, Airflow DAGs, full CI/CD workflows), see `REFERENCE.md`.

## Reference Materials

- `REFERENCE.md` -- Extended patterns: Kubeflow pipelines, Airflow DAGs, CI/CD workflows, model registry operations

## Scripts

Python standard library only, no network. Run from the skill folder; `--format text|json` on every tool (`--json` is an alias).

```bash
python3 scripts/drift_detector.py --reference assets/reference.csv --current assets/current_drifted.csv
python3 scripts/pipeline_validator.py assets/flawed_pipeline.json --strict
python3 scripts/model_registry.py --registry assets/sample_registry.json compare --name fraud_detector --versions v1 v2 v3
python3 scripts/model_registry.py --registry my_registry.json register --name fraud_detector --version v4 --metrics '{"f1":0.92}'
python3 scripts/model_registry.py --registry my_registry.json promote --name fraud_detector --version v4 --stage production
python3 scripts/model_registry.py --registry my_registry.json list --stage production --format json
```

Real output of the first command (excerpt):

```
Read 200 reference rows and 200 current rows; checked 3 feature(s), PSI threshold 0.2
Feature                 Type               PSI       KS  Drifted
plan                    categorical     4.2205        -  YES
age                     numeric         2.4647   0.5550  YES
income                  numeric         0.0379   0.0550  no
  ! 'age' PSI 2.4647 >= 0.2; mean 40.5005 -> 52.013, KS 0.555 (5% critical 0.1358)
    fix: Check the upstream source for a unit/scale or filter change; ...

FIX 2 of 3 feature(s) drifted (66.7%)
```

### Exit codes

| Code | Meaning |
|------|---------|
| 0 | Clean: no feature drifted / no pipeline errors or warnings / registry action done or no regression |
| 1 | Findings: a drifted or missing feature; a pipeline error or warning; `compare` found the newest version worse than an earlier one |
| 2 | Unusable input: missing, unreadable, empty or malformed file; invalid JSON; unknown column, model or version; duplicate version; bad stage. One `BLOCKED: ...` line on stderr, never a traceback |

### Tool Reference

| Tool | Purpose | Key Flags |
|------|---------|-----------|
| `model_registry.py` | Register, promote, list and compare model versions in a local JSON file; promotion to production archives the previous production version | `--registry <file>`, `register --name --version --metrics --params`, `promote --stage`, `list`, `compare --versions <oldest..newest> [--lower-better m]` |
| `drift_detector.py` | PSI per feature (numeric: 10 equal-width bins; categorical: category shares) plus the KS statistic with its 5% critical value; flags missing columns and new categories | `--reference <csv>`, `--current <csv>`, `--columns`, `--threshold` (PSI, default 0.2) |
| `pipeline_validator.py` | Checks stage types and order, unresolved inputs, evaluation gate, rollback, cron schedule, notifications; every finding carries a fix | `<pipeline.json>`, `--strict`, top-level `"external_inputs"` for data from outside the pipeline |

Heuristics, not tests: the PSI bands (below 0.1 stable, 0.1-0.2 moderate, 0.2 and above significant) are a long-standing credit-risk rule of thumb; PSI is unreliable below about 30 rows a side (the tool warns). `compare` treats metrics containing loss, error, rmse, mae, mse, latency, drift or fpr as lower-is-better; override with `--lower-better`.

## Troubleshooting

| Problem | Likely Cause | Resolution |
|---------|-------------|------------|
| Model latency exceeds P99 SLA (> 200 ms) | Model is too large, input preprocessing is slow, or pod resources are undersized | Profile the serving endpoint; consider model distillation, input caching, or increasing CPU/memory limits |
| `drift_detector.py` flags all features as drifted | Threshold is too low or the reference data is from a different time period than expected | Raise `--threshold` above the 0.2 default only with a stated reason or regenerate the reference dataset from a more representative window |
| Pipeline fails at the evaluation gate | Model accuracy dropped below the configured threshold | Check for data quality issues upstream; compare feature distributions with `drift_detector.py`; retrain with fresh data |
| Model registry shows "already registered" error | The exact name + version combination was previously registered | Use a new version string (e.g., v2.3.1) or remove the old entry if it was a test |
| Kubernetes pods crash-loop on model server | OOM kill due to model size exceeding memory limits, or health check timeout too short | Increase `resources.limits.memory`; extend `initialDelaySeconds` on readiness probe for large models |
| Feature store returns stale features | Materialization job failed or ran outside the TTL window | Check materialization logs; re-run `materialize_features`; consider reducing TTL or adding freshness alerts |
| `pipeline_validator.py` reports STAGE_ORDER error | Pipeline stages are defined out of the expected sequence (data -> transform -> train -> evaluate -> deploy) | Reorder stages to follow the canonical sequence; the validator expects data stages before training stages |

## Success Criteria

- All production models are registered in the model registry with version, metrics, and parameters before serving traffic.
- Drift detection runs on a scheduled cadence (at least weekly) with alerts when PSI >= 0.2 (heuristic; tune per feature).
- ML pipelines pass `pipeline_validator.py --strict` with zero errors before deployment.
- Model serving latency stays within SLA: P50 < 50 ms, P95 < 100 ms, P99 < 200 ms.
- Every model promotion to production automatically archives the previous production version.
- Rollback to the previous model version completes in under 5 minutes with zero downtime.
- Pipeline stages include evaluation gates that block deployment when accuracy drops below the defined threshold.

## Scope & Limitations

**In scope:** Model deployment (real-time and batch), ML pipeline orchestration, model registry management, drift detection (data drift, concept drift, prediction drift), feature store patterns, monitoring and alerting, Kubernetes deployment configurations, and CI/CD for ML.

**Out of scope:** Model architecture design and algorithm selection (see data-scientist), raw data ingestion pipelines, BI dashboard development, and business strategy.

**Limitations:** The Python tools use only the Python standard library. `drift_detector.py` computes PSI and the KS statistic per feature but does not support multivariate drift detection or Evidently/Alibi Detect integration. `model_registry.py` stores state in a local JSON file -- for production use, integrate with MLflow Model Registry or a similar platform. `pipeline_validator.py` validates structure and conventions but does not execute pipeline stages.

## Integration Points

- **Data Scientist** (`data-analytics/data-scientist`): Receives trained models with experiment metadata; promotes winning experiments to the registry for deployment.
- **Analytics Engineer** (`data-analytics/analytics-engineer`): Feature engineering pipelines may depend on dbt mart models; schema changes trigger pipeline revalidation.
- **Engineering** (`engineering/senior-ml-engineer`): Collaborates on model architecture optimization for serving constraints (latency, memory, GPU).
- **Infrastructure** (`engineering/`): Kubernetes configurations, autoscaling policies, and CI/CD workflows are co-managed with platform engineering.
- **Business Intelligence** (`data-analytics/business-intelligence`): Model predictions may feed into BI dashboards; monitoring metrics are surfaced in operational dashboards.
