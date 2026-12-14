/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * ForgeBench: reproducible, offline evaluation of recorded test observations.
 * This module does not run coding agents, tests, or model APIs.
 */
import { createHash } from 'node:crypto';

const VERSION = 1;
const IDENTIFIER = /^[A-Za-z][A-Za-z0-9_.-]{0,79}$/;
const CHECK_KINDS = new Set(['acceptance', 'regression']);

function id(value, label) {
  if (typeof value !== 'string' || !IDENTIFIER.test(value)) {
    throw new Error('Invalid ' + label);
  }
}
function nonnegative(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}
function sha(value) {
  return typeof value === 'string' && /^[a-fA-F0-9]{7,40}$/.test(value);
}
function metric(value, name) {
  if (value !== undefined && value !== null && !nonnegative(value)) {
    throw new Error('Invalid ' + name);
  }
}
export function validateBenchmark(dataset) {
  if (!dataset || typeof dataset !== 'object' || Array.isArray(dataset) ||
      dataset.version !== VERSION || !dataset.suite || typeof dataset.suite !== 'string') {
    throw new Error('ForgeBench requires a version 1 dataset and suite name');
  }
  id(dataset.baseline, 'baseline contender');
  id(dataset.candidate, 'candidate contender');
  if (dataset.baseline === dataset.candidate) throw new Error('Baseline and candidate must differ');
  if (typeof dataset.synthetic !== 'boolean') {
    throw new Error('Dataset must explicitly declare synthetic true or false');
  }
  if (typeof dataset.datasetRef !== 'string' || !dataset.datasetRef.trim()) {
    throw new Error('Dataset requires a provenance reference');
  }
  if (!Array.isArray(dataset.tasks) || dataset.tasks.length < 1 ||
      dataset.tasks.length > 500 || !Array.isArray(dataset.runs) ||
      dataset.runs.length > 1000) {
    throw new Error('Dataset requires 1-500 tasks and up to 1000 recorded runs');
  }
  const taskIds = new Set();
  for (const task of dataset.tasks) {
    if (!task || typeof task !== 'object') throw new Error('Invalid benchmark task');
    id(task.id, 'task id');
    if (taskIds.has(task.id)) throw new Error('Duplicate task: ' + task.id);
    taskIds.add(task.id);
    if (typeof task.repository !== 'string' || !task.repository.trim() ||
        !sha(task.revision)) {
      throw new Error('Each task requires a repository and immutable Git revision');
    }
  }
  const observed = new Set();
  for (const run of dataset.runs) {
    if (!run || typeof run !== 'object') throw new Error('Invalid observation');
    if (!taskIds.has(run.taskId)) throw new Error('Unknown task in recorded run');
    if (![dataset.baseline, dataset.candidate].includes(run.contender)) {
      throw new Error('Unknown contender in recorded run');
    }
    const key = run.taskId + '\0' + run.contender;
    if (observed.has(key)) throw new Error('Duplicate observation for ' + run.taskId);
    observed.add(key);
    if (typeof run.evidenceRef !== 'string' || !run.evidenceRef.trim()) {
      throw new Error('Recorded run requires an evidenceRef');
    }
    metric(run.durationMs, 'durationMs');
    metric(run.costUsd, 'costUsd');
    for (const key of ['inputTokens', 'outputTokens']) {
      if (run[key] !== undefined && run[key] !== null &&
          (!Number.isSafeInteger(run[key]) || run[key] < 0)) {
        throw new Error('Invalid ' + key);
      }
    }
    if (!Array.isArray(run.checks) || run.checks.length > 100) {
      throw new Error('Recorded run must contain a checks array');
    }
    const named = new Set();
    for (const check of run.checks) {
      if (!check || typeof check.name !== 'string' || !check.name.trim() ||
          !CHECK_KINDS.has(check.kind) ||
          (check.exitCode !== null &&
           (!Number.isInteger(check.exitCode) || check.exitCode < 0)) ||
          named.has(check.name)) {
        throw new Error('Invalid or duplicate recorded check');
      }
      named.add(check.name);
    }
  }
  return dataset;
}

function assessRun(run) {
  if (!run) return { status: 'not_run', regressions: null, evidenceRef: null };
  const acceptance = run.checks.filter(c => c.kind === 'acceptance');
  const regression = run.checks.filter(c => c.kind === 'regression');
  const observedFailure = run.checks.some(c => c.exitCode !== null && c.exitCode !== 0);
  let status;
  if (observedFailure) status = 'failed';
  else if (!acceptance.length || !regression.length ||
           run.checks.some(c => c.exitCode === null)) status = 'not_verifiable';
  else status = 'passed';
  return {
    status,
    regressions: regression.filter(c => c.exitCode !== null && c.exitCode !== 0).length,
    evidenceRef: run.evidenceRef,
  };
}

function hasCompletePair(baseline, candidate) {
  if (!baseline || !candidate || baseline.checks.length !== candidate.checks.length) return false;
  const kinds = new Map(baseline.checks.map(check => [check.name, check.kind]));
  return baseline.checks.some(check => check.kind === 'acceptance') &&
    baseline.checks.some(check => check.kind === 'regression') &&
    baseline.checks.every(check => check.exitCode !== null) &&
    candidate.checks.every(check => check.exitCode !== null && kinds.get(check.name) === check.kind);
}

function round(value) {
  return Number(value.toFixed(6));
}
function mean(numbers) {
  return numbers.length ? round(numbers.reduce((sum, x) => sum + x, 0) / numbers.length) : null;
}
function summarize(contender, rows) {
  const observed = rows.filter(r => r[contender].status !== 'not_run');
  const verifiable = rows.filter(r => ['passed', 'failed'].includes(r[contender].status));
  const passed = rows.filter(r => r[contender].status === 'passed').length;
  const failed = rows.filter(r => r[contender].status === 'failed').length;
  const incomplete = rows.length - verifiable.length;
  const costs = observed.map(r => r[contender].costUsd);
  const durations = observed.map(r => r[contender].durationMs);
  return {
    contender,
    tasks: rows.length,
    observedRuns: observed.length,
    verifiableRuns: verifiable.length,
    passed,
    failed,
    incomplete,
    completionRate: round(passed / rows.length),
    verifiedCoverageRate: round(verifiable.length / rows.length),
    totalCostUsd: observed.length === rows.length &&
      costs.every(nonnegative) ? round(costs.reduce((a, b) => a + b, 0)) : null,
    meanDurationMs: observed.length === rows.length &&
      durations.every(nonnegative) ? mean(durations) : null,
    regressionCheckFailures: observed.reduce((n, row) => n + row[contender].regressions, 0),
  };
}

export function evaluateBenchmark(dataset) {
  validateBenchmark(dataset);
  const runByKey = new Map(dataset.runs.map(run =>
    [run.taskId + '\0' + run.contender, run]));
  const tasks = [...dataset.tasks].sort((a, b) => a.id.localeCompare(b.id));
  const rows = tasks.map(task => {
    function scored(contender) {
      const run = runByKey.get(task.id + '\0' + contender);
      return {
        ...assessRun(run),
        costUsd: run?.costUsd ?? null,
        durationMs: run?.durationMs ?? null,
      };
    }
    return {
      taskId: task.id,
      revision: task.revision,
      baseline: scored(dataset.baseline),
      candidate: scored(dataset.candidate),
    };
  });
  const baseline = summarize('baseline', rows);
  const candidate = summarize('candidate', rows);
  const isComplete = tasks.every(task => hasCompletePair(
    runByKey.get(task.id + '\0' + dataset.baseline),
    runByKey.get(task.id + '\0' + dataset.candidate),
  ));
  const delta = isComplete ? round(candidate.completionRate - baseline.completionRate) : null;
  const comparison = {
    completePairedEvidence: isComplete,
    completionRateDelta: delta,
    totalCostUsdDelta: baseline.totalCostUsd !== null && candidate.totalCostUsd !== null ?
      round(candidate.totalCostUsd - baseline.totalCostUsd) : null,
    meanDurationMsDelta: baseline.meanDurationMs !== null && candidate.meanDurationMs !== null ?
      round(candidate.meanDurationMs - baseline.meanDurationMs) : null,
    winningClaimAllowed: false,
    explanation: !isComplete ?
      'Incomplete or mismatched checks prevent a valid matched-task comparison.' :
      dataset.synthetic ?
      'Complete synthetic fixtures are useful for testing the evaluator, not measuring real model quality.' :
      'All task pairs contain recorded checks; results still depend on independently valid evidence and a comparable setup.',
  };
  const hash = createHash('sha256').update(JSON.stringify(dataset)).digest('hex');
  return {
    schemaVersion: VERSION,
    suite: dataset.suite,
    datasetRef: dataset.datasetRef,
    synthetic: dataset.synthetic,
    datasetSha256: hash,
    baseline: { ...baseline, modelId: dataset.baseline },
    candidate: { ...candidate, modelId: dataset.candidate },
    comparison,
    tasks: rows,
    execution: 'offline-reported-evidence-only',
    warnings: [
      'ForgeBench does not run tasks or inspect evidence artifacts; evidenceRef identifies user-supplied source data.',
      'Use the same tasks, evaluation checks, budgets and environments before interpreting performance differences.',
      'A reported check exit code is not independently authenticated by this tool.',
    ],
  };
}
