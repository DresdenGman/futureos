import type { Decision } from '@/lib/types';

export const BASELINE_EVIDENCE = '__BASELINE__';

export function decisionScore(
  probability: number,
  expectedValue: number,
  reversibility: number,
) {
  const scaledValue = Math.min(1, Math.log10(Math.max(10, expectedValue)) / 6);
  return Math.round(
    probability * 0.58 + scaledValue * 100 * 0.24 + reversibility * 0.18,
  );
}

type ForecastHistoryRow = {
  probability: number;
  evidence: string;
  createdAt: string;
};

/**
 * Pick the pre-committed forecast from a decision's belief history.
 *
 * Every decision is created together with a `__BASELINE__` belief row that
 * stores the probability entered with the decision contract. That row is
 * preferred; if it is missing, the earliest recorded row is used. Returns
 * null when there is no history at all.
 */
export function originalProbabilityFromHistory(
  history: readonly ForecastHistoryRow[],
): number | null {
  const baseline = history.find((row) => row.evidence === BASELINE_EVIDENCE);
  if (baseline) return baseline.probability;
  if (!history.length) return null;
  const earliest = [...history].sort((a, b) =>
    a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0,
  )[0];
  return earliest.probability;
}

/**
 * The forecast that was committed before any later update. Falls back to the
 * current probability only when no original forecast is available.
 */
export function preCommittedProbability(decision: Decision): number {
  return decision.originalProbability ?? decision.probability;
}

function meanBrier(
  decisions: Decision[],
  forecastOf: (decision: Decision) => number,
): number | null {
  const resolved = decisions.filter(
    (decision) => decision.status === 'resolved' && decision.outcome !== null,
  );
  if (!resolved.length) return null;
  return (
    resolved.reduce((sum, decision) => {
      const forecast = forecastOf(decision) / 100;
      const outcome = decision.outcome ? 1 : 0;
      return sum + (forecast - outcome) ** 2;
    }, 0) / resolved.length
  );
}

/**
 * Mean Brier score of the original, pre-committed forecasts. Later belief
 * updates do not change this score, so moving a forecast just before
 * resolution cannot improve it.
 */
export function brierScore(decisions: Decision[]): number | null {
  return meanBrier(decisions, preCommittedProbability);
}

/**
 * Mean Brier score of the latest recorded forecast (after any updates).
 * Reported separately and never used as the primary score.
 */
export function latestForecastBrierScore(decisions: Decision[]): number | null {
  return meanBrier(decisions, (decision) => decision.probability);
}

/**
 * `(1 − Brier) × 100` on the original forecasts. This is an accuracy score,
 * not a measure of calibration.
 */
export function accuracyScore(decisions: Decision[]): number | null {
  const score = brierScore(decisions);
  return score === null ? null : Math.max(0, Math.round((1 - score) * 100));
}

/** @deprecated Misnamed: this is `accuracyScore`, not calibration. */
export const calibrationScore = accuracyScore;
