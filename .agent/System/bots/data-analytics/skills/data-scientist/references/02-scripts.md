<!-- Adaptado para o catálogo dos bots em 2026-12-04. Fonte original: borghei/Claude-Skills/data-analytics (8af464d, MIT + Commons Clause). -->

# Scripts, Troubleshooting, Integration Points

## Scripts

Standard library only; each reads the user's file or arguments. `scripts/stats_lib.py` (shared, not a command) holds exact t and chi-square distributions (regularized incomplete beta and gamma), so small samples get correct p-values.

```bash
python3 scripts/hypothesis_tester.py abtest --file assets/sound_ab_test.csv --group-col variant --metric-col converted --unit-col user_id
python3 scripts/hypothesis_tester.py proportion --successes-a 412 --trials-a 5000 --successes-b 471 --trials-b 5000
python3 scripts/hypothesis_tester.py ttest --file assets/sample_paired.csv --col-a before --col-b after --paired
python3 scripts/hypothesis_tester.py chi-square --file assets/sound_contingency.csv --format json
python3 scripts/hypothesis_tester.py sample-size --baseline 0.08 --mde 0.10 --available-per-group 4000
python3 scripts/feature_selector.py assets/flawed_churn.csv --target churned
python3 scripts/model_evaluator.py assets/sound_predictions.csv --label-col y_true --score-col y_score --threshold 0.5
python3 scripts/experiment_tracker.py log --log-file runs.json --name gbm_v2 --params '{"max_depth": 4}' --metrics '{"val_auc": 0.82}'
python3 scripts/experiment_tracker.py compare --log-file assets/flawed_experiments.json --format json
```

| Tool | What it does | Findings it raises |
|------|--------------|--------------------|
| `hypothesis_tester.py` | `abtest` readout from a per-unit export; `proportion`, `ttest` (Welch or `--paired`), `chi-square` on a count table; `sample-size` for binary (`--baseline --mde`) or numeric (`--sd --mde-abs`) outcomes, with `--variants`, `--daily-traffic`, `--available-per-group`. All take `--alpha`, `--comparisons`, `--format`. | SAMPLE_RATIO_MISMATCH, CROSS_ARM_UNITS, REPEATED_UNITS, UNUSABLE_OUTCOME, SMALL_COUNTS, SMALL_SAMPLE, SMALL_EXPECTED_COUNTS (Cochran, 1954), INCOMPLETE_PAIRS, UNDERPOWERED (with the effect the available sample can detect) |
| `feature_selector.py` | Ranks features by mutual information with the target (share of target entropy, Miller-Madow corrected), \|Pearson r\|, and single-feature accuracy vs the majority baseline | LEAKAGE, MISSINGNESS_LEAK, ID_LIKE, CONSTANT, HIGH_NULL, TARGET_MISSING; notes NEAR_CONSTANT, HIGH_CARDINALITY, WEAK_SIGNAL, IMBALANCED_TARGET |
| `model_evaluator.py` | Classification: confusion matrix, accuracy vs majority baseline, precision/recall/F1, ROC-AUC with 95% CI (Hanley & McNeil, 1982), average precision, Brier vs base rate, calibration by quintile, F1-best threshold. Regression (`--task regression`): MAE, RMSE, R^2, bias, MAPE, mean-predictor MAE | BELOW_BASELINE, NO_SKILL, INVERTED_SCORES, SUSPICIOUSLY_PERFECT, WORSE_THAN_BASE_RATE, MISCALIBRATED, FEW_POSITIVES, WORSE_THAN_MEAN, BIASED; notes THRESHOLD, MAPE_ZEROS |
| `experiment_tracker.py` | `log`, `list`, `compare` runs in a JSON file (`--log-file`, default `./experiments.json`); best per metric respects direction (loss/error/rmse lower is better, `--lower-better` for others) | NOT_COMPARABLE (different data/split), MISSING_METRIC, NON_NUMERIC_METRIC, TRAIN_ONLY_METRIC; notes WITHIN_NOISE, DIFFERENT_SEEDS |

Samples in `assets/` come as sound / flawed / malformed sets: `*_ab_test.csv`, `*_contingency.csv`, `*_churn.csv`, `*_predictions.csv`, `*_experiments.json`, plus `sample_paired.csv` for the paired t test. `assets/contract.json` lists the expected exit code of every run.

### Exit codes

| Code | Meaning |
|------|---------|
| 0 | The test or evaluation ran and nothing undermines it (notes may remain); `log`/`list` succeeded |
| 1 | It ran, but a finding must be fixed before the result is used (SRM, leakage, below-baseline model, unfair comparison, underpowered plan) |
| 2 | Unusable input: missing file or column, one group only, non-numeric counts, invalid JSON. One `BLOCKED:` line on stderr, never a traceback |

### Real output

```text
$ python3 scripts/hypothesis_tester.py abtest --file assets/flawed_ab_test.csv --group-col variant --metric-col converted --unit-col user_id
FIX 3 issue(s) before using this result
Read: rows=3795, groups={'control': 2000, 'treatment': 1795}, control=control, outcome=binary (0/1), comparisons=1, alpha=0.05, adjusted_alpha=0.05
Sample ratio check: observed {'control': 2000, 'treatment': 1795}, expected [1897.5, 1897.5], chi-square 11.074, p=0.0009

| Comparison | A | B | Difference | 95% CI | p-value | Significant | Effect |
|---|---|---|---|---|---|---|---|
| treatment vs control | 0.101 | 0.14039 | 0.03939 | 0.018589 to 0.060191 | 0.0002 | yes (alpha 0.05) | Cohen's h 0.1213 (negligible) |

- treatment vs control: UNRELIABLE until the findings below are fixed. Significant: difference 0.03939 ...
```

## Troubleshooting

| Problem | Likely cause | Resolution |
|---------|-------------|------------|
| SAMPLE_RATIO_MISMATCH on a test that "looks fine" | Units lost or duplicated in one arm (redirects, bot filters, late assignment) | Do not read the result; find the leak, re-run on a clean window. Pass `--expected-split` if the plan was not equal |
| REPEATED_UNITS | The export is per session or per event, not per user | Aggregate to one row per user (MAX for conversion, SUM for revenue) and re-run |
| Significant result, negligible effect | Large samples make tiny differences significant | Decide on whether the whole 95% interval clears the smallest effect worth shipping |
| LEAKAGE on a feature you trust | It is recorded after the outcome (refunds, cancellation fields) | Check when the field is written; if after the prediction moment, drop it |
| BELOW_BASELINE with a good AUC | Imbalanced classes and a 0.5 threshold | Pick the threshold on validation data from error costs; report recall/precision, not accuracy |
| NOT_COMPARABLE | Runs evaluated on different data versions or splits | Re-run on one split, or compare only within a split |
| p-value differs slightly from another tool | Different interval method or continuity correction | The t and chi-square tails here are exact; the proportion interval is Wald (stated in the output) |

## Success Criteria

- Every ML project follows the Define-Collect-Engineer-Train-Evaluate-Communicate workflow before deployment.
- `feature_selector.py` runs on the training table before any model is trained, and every LEAKAGE finding is resolved.
- Runs are compared with `experiment_tracker.py compare` only when it exits 0 (same data and split, same metrics).
- Model evaluation reports include at least 3 metrics (e.g., F1, AUC-ROC, precision) and comparison against a baseline.
- A/B tests pre-register the hypothesis, sample size calculation, and primary metric before data collection begins.
- Statistical tests report effect size and confidence intervals, not just p-values.
- Business impact is quantified in dollar terms or user-metric terms (computed from the evaluation, not estimated).

## Scope & Limitations

**In scope:** experiment design and sizing, A/B readouts from raw exports, significance tests with intervals, feature screening, model evaluation from predictions, experiment comparison.

**Out of scope:** training models (the snippets above show the shape; the tools evaluate their output), deployment and drift monitoring (see `ml-ops-engineer` in the Assistant catalog), test selection for unusual designs and multiplicity beyond Bonferroni (`statistical-analyst`), data-quality profiling (`data-analyst`).

**Limitations:** standard library only and in-memory CSV/JSON. Sequential (always-valid) testing is not implemented: if the test was peeked at, say so and treat the readout as exploratory. Mutual information on numeric features uses 10 equal-frequency bins, an approximation. Thresholds marked *heuristic* in the output (SRM alarm p < 0.001, leakage shares, calibration gap 0.10, 30 rows per class) are this skill's defaults, not published standards.

## Integration Points

- **MLOps Engineer** (see `ml-ops-engineer` in the Assistant catalog): Trained models are handed off for production deployment, monitoring, and registry management.
- **Data Analyst** (`data-analytics/data-analyst`): Complex analytical questions requiring predictive modeling are escalated from the analyst to the data scientist.
- **Analytics Engineer** (see `analytics-engineer` in the Assistant catalog): Feature engineering pipelines may depend on mart models as upstream data sources.
- **Product Team** (`product-team/`): Experiment results inform product decisions; A/B test designs are co-created with product managers.
- **Engineering** (`engineering/senior-ml-engineer`): Algorithm implementation details and model architecture decisions bridge data science and ML engineering.
