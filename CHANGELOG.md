# Changelog

Notable product changes are recorded here. Dates use ISO 8601.

## Unreleased

- Decision-memory Brier score now uses the original forecast committed with each decision (its baseline belief row), so later updates, including a last-minute move to 99%, cannot improve it. The latest-forecast Brier score is shown separately.
- Renamed the `(1 − Brier) × 100` indicator from "Calibration" to "Accuracy score". `/api/insights` adds `accuracyScore` and `latestForecastBrierScore`; `calibrationScore` remains as a deprecated alias of `accuracyScore`.
- Added unit tests for decision scoring (`npm test`).
- README: Bayesian revision is described as framing; the product records user-entered updates and does not compute a posterior.
- Homepage, guided demo and challenge copy: fixed numbers are labelled as example data, and the copy no longer claims calibration from one score, computed posteriors or option value, a process-vs-luck score, monitoring, or formula-driven recommendations. The demo's Learn scene shows the Brier and accuracy scores for its own 61% forecast.
- Calibration Test labels results by the gap between confidence and accuracy instead of a Brier cutoff, and notes that ten questions are too few to measure calibration.
- Memory, workspace and research copy describe the Brier rule as scoring forecasts and the memory insights as fixed rules. The benchmark's 24/24 result is described as a self-check of the scorer, not a test of the app.

## 1.0.0 — 2026-08-30

- Released the complete Frame → Forecast → Update → Resolve decision loop.
- Added private decision memory, evidence-linked belief revisions, outcome resolution, and calibration insights.
- Added no-login Decision Quality and Probability Calibration instruments.
- Added privacy-minimized source attribution and public aggregate impact evidence.
- Published the falsifiable FutureOS research protocol and applied-mathematics foundations.
- Open-sourced the product under the MIT License.

## Earlier prototypes

The original probabilistic-forecasting implementation is preserved in repository history and the `v0.1.0-beta.2` and `v0.1.0-beta.3` tags.
