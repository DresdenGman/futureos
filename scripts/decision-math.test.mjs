import test from 'node:test';
import assert from 'node:assert/strict';
import {
  accuracyScore,
  brierScore,
  calibrationScore,
  latestForecastBrierScore,
  originalProbabilityFromHistory,
  preCommittedProbability,
} from '../lib/decision-math.ts';

function decision(overrides = {}) {
  return {
    id: 'd1',
    title: 'Ship pilot',
    question: 'Will the pilot ship by Friday?',
    successCriteria: 'Pilot is live',
    deadline: '2026-01-01',
    selectedOption: 'Ship',
    expectedValue: 1000,
    reversibility: 50,
    probability: 60,
    originalProbability: 60,
    reversalTrigger: 'Blocking bug',
    status: 'resolved',
    outcome: true,
    outcomeNote: null,
    outcomeMetric: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

test('moving the forecast to 0.99 before resolution does not change the primary Brier score', () => {
  const committed = [
    decision({
      id: 'a',
      probability: 60,
      originalProbability: 60,
      outcome: true,
    }),
    decision({
      id: 'b',
      probability: 30,
      originalProbability: 30,
      outcome: false,
    }),
  ];
  const before = brierScore(committed);
  const beforeAccuracy = accuracyScore(committed);

  // Same decisions, but the latest forecast was moved to 99% (or 1%) just
  // before resolving. Only `probability` changes; the original stays.
  const gamed = [
    decision({
      id: 'a',
      probability: 99,
      originalProbability: 60,
      outcome: true,
    }),
    decision({
      id: 'b',
      probability: 1,
      originalProbability: 30,
      outcome: false,
    }),
  ];

  assert.equal(brierScore(gamed), before);
  assert.equal(accuracyScore(gamed), beforeAccuracy);
  // (0.4² + 0.3²) / 2 = 0.125
  assert.ok(Math.abs(before - 0.125) < 1e-12);
  assert.equal(beforeAccuracy, 88);
});

test('latest-forecast Brier is reported separately and does reflect updates', () => {
  const gamed = [
    decision({
      id: 'a',
      probability: 99,
      originalProbability: 60,
      outcome: true,
    }),
  ];
  assert.ok(Math.abs(latestForecastBrierScore(gamed) - 0.0001) < 1e-12);
  assert.ok(Math.abs(brierScore(gamed) - 0.16) < 1e-12);
});

test('falls back to the stored probability when no original is known', () => {
  const legacy = decision({ probability: 80, originalProbability: undefined });
  assert.equal(preCommittedProbability(legacy), 80);
  assert.ok(Math.abs(brierScore([legacy]) - 0.04) < 1e-12);
});

test('open or unresolved decisions are excluded', () => {
  assert.equal(brierScore([decision({ status: 'open', outcome: null })]), null);
  assert.equal(accuracyScore([]), null);
});

test('calibrationScore is a deprecated alias of accuracyScore', () => {
  const items = [
    decision({ probability: 99, originalProbability: 70, outcome: false }),
  ];
  // Exercising the deprecated alias on purpose.
  // oxlint-disable-next-line typescript/no-deprecated
  assert.equal(calibrationScore(items), accuracyScore(items));
});

test('original probability prefers the baseline row, then the earliest row', () => {
  const history = [
    {
      probability: 99,
      evidence: 'late move',
      createdAt: '2026-01-03T00:00:00.000Z',
    },
    {
      probability: 55,
      evidence: '__BASELINE__',
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      probability: 70,
      evidence: 'update',
      createdAt: '2026-01-02T00:00:00.000Z',
    },
  ];
  assert.equal(originalProbabilityFromHistory(history), 55);

  const withoutBaseline = history.filter(
    (row) => row.evidence !== '__BASELINE__',
  );
  assert.equal(originalProbabilityFromHistory(withoutBaseline), 70);
  assert.equal(originalProbabilityFromHistory([]), null);
});
