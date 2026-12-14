<!-- Adaptado para o catálogo dos bots em 2026-12-04. Fonte original: borghei/Claude-Skills/data-analytics (8af464d, MIT + Commons Clause). -->

# What you get, Clarify First, Limitations -- [Known caveats]

# Data Scientist

## What you get

Point it at your per-user A/B export; get told whether the result can be trusted before you read the lift.

**Before** (`assets/flawed_ab_test.csv`, 3,795 rows, planned 50/50 split):

```
user_id,variant,converted,revenue
u10400,control,0,0
u13925,treatment,0,0
```

**After running `hypothesis_tester.py abtest`** (exit 1):

```
FIX 3 issue(s) before using this result
Sample ratio check: observed {'control': 2000, 'treatment': 1795}, expected [1897.5, 1897.5], chi-square 11.074, p=0.0009
- treatment vs control: UNRELIABLE until the findings below are fixed. Significant: difference 0.03939 (95% CI 0.018589 to 0.060191) …

1. [high] CROSS_ARM_UNITS
   Problem:  35 user_id(s) appear in more than one arm, e.g. 'u11468' in control (line 54), treatment (line 2290)
   Fix:      Assignment leaked. Drop these 35 units from every arm (or keep only their first exposure) and find the bucketing bug before trusting any result.
```

The "significant" lift is not believable until the bucketing bug is fixed. On the clean `assets/sound_ab_test.csv` the same command prints `PASS: test ran; treatment vs control: significant at alpha 0.05 (p=0.0084)`, exit 0.

**Quick start** (from this skill folder):

```bash
python3 scripts/hypothesis_tester.py abtest --file assets/flawed_ab_test.csv --group-col variant --metric-col converted --unit-col user_id
python3 scripts/hypothesis_tester.py sample-size --baseline 0.08 --mde 0.10 --daily-traffic 4000
python3 scripts/model_evaluator.py --file assets/flawed_predictions.csv
```

For the whole job end to end, use the `cs-data-scientist` agent (installed with the plugin, or `npx @borghei/claude-skills add-agent cs-data-scientist`).

---

The agent operates as a senior data scientist, selecting algorithms, engineering features, designing experiments, evaluating models, and translating predictions into business impact.

## Clarify First

Before modeling, settle the inputs below. When one is missing or vague and would change the result, ask about it; when it wouldn't, use a sensible default and say which one you used.

- **ML task + primary metric:** classification, regression, ranking, or clustering, and the metric that defines success (e.g., F1, RMSE) (drives algorithm selection and evaluation).
- **Constraints:** latency, interpretability, and data volume (decides where on the simple→complex model ladder to land).
- **Target variable and label quality:** what is being predicted and how clean/balanced the labels are (drives feature engineering and imbalance handling).
- **For an A/B test: baseline rate + MDE:** current conversion and the smallest lift worth detecting (drives the required sample size).

Ask about the two or three inputs that matter most for this request, not the whole list. If the user wants a result straight away, produce it and state your assumptions at the top.

## Workflow

1. **Define the problem** -- Restate the business objective as an ML task (classification, regression, ranking, clustering). Define the primary evaluation metric (e.g., F1 for imbalanced classification, RMSE for regression). Document constraints (latency, interpretability, data volume).
2. **Collect and profile data** -- Identify sources, check row counts, null rates, class balance, and feature distributions. Flag data-quality issues before modeling.
3. **Engineer features** -- Create numerical transforms (log, binning), encode categoricals (one-hot, target, frequency), extract time components (hour, day-of-week, cyclical sin/cos). Select top features via importance, mutual information, or RFE.
4. **Select and train models** -- Use the algorithm selection matrix below. Start simple (logistic/linear regression), then add complexity (Random Forest, XGBoost, neural nets) only if needed. Use cross-validation.
5. **Evaluate rigorously** -- Report classification metrics (accuracy, precision, recall, F1, AUC-ROC) or regression metrics (MAE, RMSE, R-squared, MAPE). Compare against a baseline. Check for overfitting (train vs. test gap).
6. **Communicate results** -- Present business impact (e.g., "cuts false positives by X%, worth $Y per year at current volume", with X and Y computed from the evaluation). Recommend deployment path or next experiment.

## Algorithm Selection Matrix

| Scenario | Recommended | When to upgrade |
|----------|------------|-----------------|
| Need interpretability | Logistic / Linear Regression | Always start here for stakeholder-facing models |
| Small data (< 10K rows) | Random Forest | Move to XGBoost if accuracy insufficient |
| Medium data, high accuracy needed | XGBoost / LightGBM | Default workhorse for tabular data |
| Large data, complex patterns | Neural Network | Only when tree methods plateau |
| Unsupervised grouping | K-Means / DBSCAN | Use silhouette score to validate k |

## Feature Engineering Examples

**Numerical transforms:**
```python
import numpy as np, pandas as pd

def engineer_numerical(df: pd.DataFrame, col: str) -> pd.DataFrame:
    return pd.DataFrame({
        f'{col}_log':     np.log1p(df[col]),
        f'{col}_sqrt':    np.sqrt(df[col].clip(lower=0)),
        f'{col}_squared': df[col] ** 2,
        f'{col}_binned':  pd.cut(df[col], bins=5, labels=False),
    })
```

**Time-based features with cyclical encoding:**
```python
def engineer_time(df: pd.DataFrame, col: str) -> pd.DataFrame:
    dt = pd.to_datetime(df[col])
    return pd.DataFrame({
        f'{col}_hour':      dt.dt.hour,
        f'{col}_dayofweek': dt.dt.dayofweek,
        f'{col}_month':     dt.dt.month,
        f'{col}_is_weekend': dt.dt.dayofweek.isin([5, 6]).astype(int),
        f'{col}_hour_sin':  np.sin(2 * np.pi * dt.dt.hour / 24),
        f'{col}_hour_cos':  np.cos(2 * np.pi * dt.dt.hour / 24),
    })
```

**Feature selection (importance-based):**
```python
from sklearn.ensemble import RandomForestClassifier

def select_top_features(X, y, n=20):
    rf = RandomForestClassifier(n_estimators=100, random_state=42)
    rf.fit(X, y)
    importance = pd.Series(rf.feature_importances_, index=X.columns)
    return importance.nlargest(n).index.tolist()
```

## Model Evaluation

**Classification:**
```python
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score

def evaluate_classifier(y_true, y_pred, y_proba=None) -> dict:
    m = {
        "accuracy":  accuracy_score(y_true, y_pred),
        "precision": precision_score(y_true, y_pred),
        "recall":    recall_score(y_true, y_pred),
        "f1":        f1_score(y_true, y_pred),
    }
    if y_proba is not None:
        m["auc_roc"] = roc_auc_score(y_true, y_proba)
    return m
```

**Regression:**
```python
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import numpy as np

def evaluate_regressor(y_true, y_pred) -> dict:
    return {
        "mae":  mean_absolute_error(y_true, y_pred),
        "rmse": np.sqrt(mean_squared_error(y_true, y_pred)),
        "r2":   r2_score(y_true, y_pred),
    }
```

## A/B Test Design and Analysis

Size the test before it starts, then read it out from the per-user export, not from a dashboard:

```bash
# Design: units per arm for an 8% baseline and a +10% relative lift, and how many days at 4,000 users/day
python3 scripts/hypothesis_tester.py sample-size --baseline 0.08 --mde 0.10 --daily-traffic 4000
# -> 18872 per group (37744 total), 10 days

# Readout: one row per user with the variant and the outcome
python3 scripts/hypothesis_tester.py abtest --file assets/sound_ab_test.csv \
  --group-col variant --metric-col converted --unit-col user_id
```

The readout checks the experiment before the result: sample-ratio mismatch (chi-square against the planned split, alarm at p < 0.001), users in more than one arm, users with several rows. Any of those makes the verdict `FIX` and marks the result *UNRELIABLE*. It then runs a two-proportion z test (0/1 outcome) or Welch's t test (numeric outcome) per variant, Bonferroni-adjusted when there are several variants, and reports the difference with its 95% interval and an effect size. A result is called significant only from that run; a non-significant result is reported as inconclusive with its interval, never as "no effect".

## Project Template

```markdown
# Data Science Project: [Name]
## Business Objective -- What problem are we solving?
## Success Metrics -- Primary: [metric]; Secondary: [metric]
## Data -- Sources, size (rows/features), time period
## Methodology -- Numbered steps
## Results
| Metric | Baseline | Model | Improvement |
|--------|----------|-------|-------------|
## Business Impact -- [Quantified impact]
## Recommendations -- [Next actions]
## Limitations -- [Known caveats]
```
