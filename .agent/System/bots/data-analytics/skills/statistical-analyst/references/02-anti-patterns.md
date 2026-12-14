<!-- Adaptado para o catálogo dos bots em 2026-12-04. Fonte original: borghei/Claude-Skills/data-analytics (8af464d, MIT + Commons Clause). -->

# Anti-Patterns, Files, Scope & Limitations

## Anti-Patterns

### P-hacking by exploration
**Mistake:** Twenty metrics, six segments, and three time windows get compared; the one combination that clears p < 0.05 becomes the headline.
**Why it happens:** It rarely feels like cheating. Each individual comparison is a reasonable question, the analyst is genuinely curious, and the tooling makes slicing free. Nobody counts the comparisons because nobody wrote them down.
**Instead:** Name one primary metric before the data arrive and pre-register the subgroups you will examine. Everything else is exploratory, gets Benjamini-Hochberg correction, and is reported as hypothesis-generating rather than decisive. With α = 0.05 and 20 uncorrected comparisons, the chance of at least one false positive is 64% — a coin flip dressed as a finding.

### Peeking at a running experiment
**Mistake:** The dashboard is checked daily and the test is stopped the moment p dips below 0.05.
**Why it happens:** The data are right there, stopping early saves time and traffic, and each individual look feels harmless. The intuition that "more data can only help" is exactly backwards here.
**Instead:** Fix the horizon, compute n up front, and do not look — or use a method built for continuous monitoring (group sequential with O'Brien-Fleming spending, or always-valid confidence sequences). Repeated peeking at an uncorrected fixed-horizon test drives the real false-positive rate to 20-30%: a random walk crosses the threshold eventually even when nothing is happening. If it has already happened, report the result as exploratory and re-run with a fixed horizon.

### Reading a null result as "no effect"
**Mistake:** p = 0.31, so the memo says the change made no difference and the feature is killed.
**Why it happens:** "Not significant" sounds like "no effect," and the alternative sentence — "we ran a study that could not answer the question" — is uncomfortable to write.
**Instead:** Report the interval. If it runs from −0.2% to +4.1%, the study is consistent with a substantial gain and has ruled out almost nothing. State the largest effect you could have missed. Only a *narrow* interval around zero supports "no meaningful effect," and that distinction is invisible in the p-value.

### Confusing significance with importance
**Mistake:** At n = 400,000 a 0.02% conversion difference reaches p < 0.001 and gets a roadmap slot.
**Why it happens:** p-values conflate effect size with sample size, so at large n everything is significant. The number looks impressive precisely because the sample is large.
**Instead:** Set the decision threshold from the economics — cost to ship divided by value per unit — before the analysis. Then compare the interval to that threshold, not to zero. The reciprocal error matters equally: at small n, an important effect can miss significance and get discarded.

### Ignoring the unit of measurement
**Mistake:** A test on 50,000 sessions from 4,000 users treats every session as an independent observation.
**Why it happens:** The event table has 50,000 rows, the tooling counts rows, and the resulting p-value is gratifyingly small. It is invisible unless someone explicitly compares row count to unit count.
**Instead:** Aggregate to the unit of assignment before testing, or use a cluster-robust method. Treating clustered rows as independent can understate the standard error several-fold and turn pure noise into a highly significant result. This is the single most common invalidating error in applied product analytics, and the cheapest to check.

## Files

| File | Purpose |
|------|---------|
| `scripts/test_selector.py` | Recommends one test from question type, outcome type, group structure, and distribution; returns assumptions, fallback, required sample size for a stated MDE, and design warnings |
| `scripts/run_test.py` | Runs two-proportion z, Welch's t, chi-square, and Mann-Whitney with effect sizes, confidence intervals, Bonferroni-adjusted thresholds, and assumption warnings |
| `scripts/test_impl.py` | The four test implementations behind `run_test.py`, with their effect-size magnitude readings; `--selftest` verifies each against a worked example |
| `scripts/stats_core.py` | Normal, Student's t, and chi-square distributions plus the Wilson interval, in stdlib `math` only; `--selftest` verifies all 18 against published reference values |
| `references/test-selection-and-assumptions.md` | Selection tree, which assumptions are load-bearing and how each fails, power formulas and sizing tables, multiple-comparison corrections, sequential testing |
| `references/effect-sizes-and-communication.md` | Effect sizes per test with thresholds, interval choice and interpretation, language for non-statisticians, practical-vs-statistical significance, reporting checklist |
| `assets/sample_question.json` | Question spec for the selector — an underpowered 3-variant conversion test |
| `assets/sample_experiment.json` | Two-proportion conversion data |
| `assets/sample_revenue.json` | Continuous order-value data for Welch's t |
| `assets/sample_contingency.json` | 3x4 contingency table for chi-square |
| `assets/sample_session_times.json` | Right-skewed time-on-task data for Mann-Whitney |
| `assets/sound_question.json` | A sized, single-comparison design: the selector exits 0 |
| `assets/flawed_experiment.json` | Two-proportion data with fewer than 5 conversions in one arm: `run_test.py` exits 1 |
| `assets/malformed_question.json`, `assets/malformed_experiment.json` | Broken JSON and a one-arm export: both exit 2 |
| `assets/contract.json` | Every command run with its expected exit code |
| `assets/experiment_design_template.md` | Pre-registration template: question, primary metric, decision threshold, sizing, stopping rule, deviations log |

## Scope & Limitations

**In Scope:**
- Test selection from question type, outcome type, group structure and distribution, with load-bearing assumptions and a fallback per test (`test_selector.py`)
- Sample size per group for a stated baseline and minimum effect at a chosen alpha and power
- Running two-proportion z, Welch's t, chi-square of independence and Mann-Whitney U with effect sizes, confidence intervals and a Bonferroni-adjusted threshold (`run_test.py`)
- Auditing someone else's statistical claim: unit of measurement, comparison count, re-running from raw counts, reading null results through the interval
- A pre-registration template for question, primary metric, decision threshold, sizing and stopping rule

**Out of Scope:**
- Running McNemar, paired t, ANOVA, Kruskal-Wallis, Poisson rate ratio, correlation or interrupted time series; the selector recommends these but marks them as not runnable here
- Setting up and instrumenting the experiment itself (see `product-team/ab-test-setup/` and `marketing/ab-test-setup/`)
- Cleaning, joining or querying raw data (see `skills/data-analyst/`)
- Predictive modelling and machine learning (see `skills/data-scientist/`)
- Sequential and always-valid testing; the references describe these methods but no tool implements them

**Important Caveats:**
- The tools read hand-prepared JSON files. They do not connect to analytics platforms or event tables.
- The distributions are implemented in the standard library rather than scipy. `stats_core.py --selftest` checks them against published reference values and should pass before any result is trusted.
- The tools do not detect clustering. If units repeat across rows, the data must be aggregated to the unit of assignment first, or every result is invalid.
- The decision threshold, the primary metric and the size of the comparison family are inputs the team supplies. The output is only as honest as those choices.
