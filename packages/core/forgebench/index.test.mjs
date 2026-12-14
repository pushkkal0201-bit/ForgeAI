/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateBenchmark, validateBenchmark } from './index.mjs';

const checks = (exit = 0, regressionExit = 0) => [
  { name: 'acceptance-tests', kind: 'acceptance', exitCode: exit },
  { name: 'regression-tests', kind: 'regression', exitCode: regressionExit },
];
const observation = (taskId, contender, exit = 0, costUsd = 0.01) => ({
  taskId, contender, evidenceRef: 'fixture:' + taskId + ':' + contender,
  checks: checks(exit), costUsd, durationMs: 100, inputTokens: 1000, outputTokens: 200,
});
function suite(overrides = {}) {
  return {
    version: 1, suite: 'example-synthetic', synthetic: true, datasetRef: 'fixture:demo',
    baseline: 'old', candidate: 'new',
    tasks: [
      { id: 'a', repository: 'example/repo', revision: 'a'.repeat(40) },
      { id: 'b', repository: 'example/repo', revision: 'b'.repeat(40) },
    ],
    runs: [
      observation('a', 'old', 0, 0.01),
      observation('b', 'old', 1, 0.02),
      observation('a', 'new', 0, 0.015),
      observation('b', 'new', 0, 0.02),
    ],
    ...overrides,
  };
}

test('computes paired completion, evidence coverage, cost, and provenance fingerprint', () => {
  const report = evaluateBenchmark(suite());
  assert.equal(report.baseline.passed, 1);
  assert.equal(report.candidate.passed, 2);
  assert.equal(report.baseline.completionRate, 0.5);
  assert.equal(report.candidate.completionRate, 1);
  assert.equal(report.comparison.completionRateDelta, 0.5);
  assert.equal(report.comparison.totalCostUsdDelta, 0.005);
  assert.equal(report.comparison.completePairedEvidence, true);
  assert.equal(report.comparison.winningClaimAllowed, false);
  assert.equal(report.datasetSha256, evaluateBenchmark(suite()).datasetSha256);
});

test('missing observations block a complete comparison without silently dropping tasks', () => {
  const runs = suite().runs.filter(run => !(run.taskId === 'b' && run.contender === 'new'));
  const report = evaluateBenchmark(suite({ runs }));
  assert.equal(report.candidate.passed, 1);
  assert.equal(report.candidate.completionRate, 0.5);
  assert.equal(report.candidate.incomplete, 1);
  assert.equal(report.candidate.totalCostUsd, null);
  assert.equal(report.comparison.completePairedEvidence, false);
  assert.equal(report.comparison.completionRateDelta, null);
  assert.equal(report.tasks[1].candidate.status, 'not_run');
});

test('null exit codes or missing regression checks are not treated as success', () => {
  const missingCheck = { ...observation('a', 'new'), checks: [checks()[0]] };
  const runs = suite().runs.map(run =>
    run.taskId === 'a' && run.contender === 'new' ? missingCheck : run);
  const report = evaluateBenchmark(suite({ runs }));
  assert.equal(report.tasks[0].candidate.status, 'not_verifiable');
  assert.equal(report.comparison.completePairedEvidence, false);
});

test('failing regression check makes a run fail', () => {
  const runs = suite().runs.map(run =>
    run.taskId === 'a' && run.contender === 'new'
      ? { ...run, checks: checks(0, 3) } : run);
  const report = evaluateBenchmark(suite({ runs }));
  assert.equal(report.tasks[0].candidate.status, 'failed');
  assert.equal(report.candidate.regressionCheckFailures, 1);
});

test('rejects duplicate observations and missing evidence references', () => {
  const runs = suite().runs;
  assert.throws(() => validateBenchmark(suite({ runs: [...runs, runs[0]] })), /Duplicate observation/);
  assert.throws(() => validateBenchmark(suite({
    runs: [{ ...runs[0], evidenceRef: '' }, ...runs.slice(1)],
  })), /evidenceRef/);
});

test('rejects unverifiable dataset declarations or invalid check exit codes', () => {
  assert.throws(() => validateBenchmark(suite({ synthetic: undefined })), /synthetic/);
  assert.throws(() => validateBenchmark(suite({
    runs: [{ ...observation('a', 'old'), checks: [
      { name: 'acceptance', kind: 'acceptance', exitCode: -1 },
    ] }],
  })), /Invalid or duplicate recorded check/);
});

test('a known failure remains visible but cannot hide incomplete evidence', () => {
  for (const partial of [checks(1, null), [checks(1)[0]], [checks(0, 1)[1]]]) {
    const data = suite();
    data.runs[1].checks = partial;
    const report = evaluateBenchmark(data);
    assert.equal(report.tasks[1].baseline.status, 'failed');
    assert.equal(report.comparison.completePairedEvidence, false);
    assert.equal(report.comparison.completionRateDelta, null);
  }
});

test('matched pairs require the same check names and kinds in any order', () => {
  const data = suite();
  const candidate = data.runs[2].checks;
  candidate.reverse();
  assert.equal(evaluateBenchmark(data).comparison.completePairedEvidence, true);
  candidate[0].name = 'other';
  assert.equal(evaluateBenchmark(data).comparison.completePairedEvidence, false);
  candidate[0].name = 'acceptance-tests';
  candidate[1].name = 'regression-tests';
  assert.equal(evaluateBenchmark(data).comparison.completePairedEvidence, false);
});
