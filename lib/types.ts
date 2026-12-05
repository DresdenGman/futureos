export type DecisionStatus = 'open' | 'resolved';

export type BeliefUpdate = {
  id: string;
  decisionId: string;
  probability: number;
  evidence: string;
  createdAt: string;
  baseline?: boolean;
};

export type Decision = {
  id: string;
  title: string;
  question: string;
  successCriteria: string;
  deadline: string;
  selectedOption: string;
  expectedValue: number;
  reversibility: number;
  probability: number;
  /** Probability committed when the decision was created (baseline row). */
  originalProbability?: number;
  reversalTrigger: string;
  status: DecisionStatus;
  outcome: boolean | null;
  outcomeNote: string | null;
  outcomeMetric: string | null;
  createdAt: string;
  updatedAt: string;
  updates?: BeliefUpdate[];
};

export type DecisionInsights = {
  total: number;
  open: number;
  resolved: number;
  averageConfidence: number;
  /** Mean Brier score of the original, pre-committed forecasts. */
  brierScore: number | null;
  /** Mean Brier score of the latest forecasts, after any updates. */
  latestForecastBrierScore: number | null;
  /** (1 − Brier) × 100 on the original forecasts. */
  accuracyScore: number | null;
  /** @deprecated Same value as `accuracyScore`; it is not a calibration measure. */
  calibrationScore: number | null;
  updateRate: number;
  strongestHabit: string;
  growthEdge: string;
};
