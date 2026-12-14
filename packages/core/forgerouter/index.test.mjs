/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { selectModel, validateRoutingConfig } from './index.mjs';

const local = {
  id: 'local-small', provider: 'ollama', locality: 'local',
  contextTokens: 20000, capabilities: ['code'],
  pricing: { inputPerMillionUsd: 0, outputPerMillionUsd: 0 },
  estimatedLatencyMs: 700,
  qualityByTask: { debug: { successRate: 0.7, samples: 20, evidence: 'fixtures:local-debug' } },
};
const remote = {
  id: 'cloud-large', provider: 'remote', locality: 'remote',
  contextTokens: 100000, capabilities: ['code', 'tool-use'],
  pricing: { inputPerMillionUsd: 2, outputPerMillionUsd: 8 },
  estimatedLatencyMs: 800,
  qualityByTask: { debug: { successRate: 0.95, samples: 20, evidence: 'fixtures:remote-debug' } },
};
function config(overrides = {}) {
  return {
    version: 1,
    task: {
      id: 'task1', kind: 'debug', sensitivity: 'public',
      estimatedInputTokens: 1000, estimatedOutputTokens: 500,
      requiredCapabilities: ['code'],
    },
    models: [local, remote],
    policy: { weights: { quality: 1, cost: 0, latency: 0 } },
    ...overrides,
  };
}
test('picks measured-quality winner for public code without executing inference', () => {
  const choice = selectModel(config());
  assert.equal(choice.selected.modelId, 'cloud-large');
  assert.equal(choice.executed, false);
  assert.equal(choice.selected.estimatedCostUsd, 0.006);
});
test('sensitive code excludes cloud models by default', () => {
  const task = { ...config().task, sensitivity: 'confidential' };
  const result = selectModel(config({ task }));
  assert.equal(result.selected.modelId, 'local-small');
  assert.match(result.rejected[0].reasons[0], /local-only/);
});
test('remote-sensitive overrides still require separate approval', () => {
  const task = { ...config().task, sensitivity: 'internal' };
  const choice = selectModel(config({
    task, policy: { allowRemoteForSensitive: true, weights: { quality: 1, cost: 0, latency: 0 } },
  }));
  assert.equal(choice.selected.modelId, 'cloud-large');
  assert.equal(choice.selected.requiresApproval, true);
});
test('enforces context, capabilities and max-cost before ranking', () => {
  const task = { ...config().task, estimatedInputTokens: 60000, maxCostUsd: 0.01,
    requiredCapabilities: ['tool-use'] };
  const choice = selectModel(config({ task }));
  assert.equal(choice.selected, null);
  assert.ok(choice.rejected.some(x => x.modelId === 'local-small'));
  assert.ok(choice.rejected.some(x => x.modelId === 'cloud-large'));
});
test('does not infer missing prices or quality evidence', () => {
  const task = { ...config().task, maxCostUsd: 1 };
  const result = selectModel(config({
    task, models: [{ ...local, pricing: undefined, qualityByTask: undefined }],
    policy: { requireQualityEvidence: true },
  }));
  assert.equal(result.selected, null);
  assert.ok(result.rejected[0].reasons.some(x => /unknown or over-budget/.test(x)));
  assert.ok(result.rejected[0].reasons.some(x => /quality evidence/.test(x)));
});
test('stable tie breaking uses model identifiers', () => {
  const models = [
    { ...local, id: 'zeta', qualityByTask: undefined },
    { ...local, id: 'alpha', qualityByTask: undefined },
  ];
  const result = selectModel(config({ models }));
  assert.equal(result.selected.modelId, 'alpha');
});
test('invalid evidence, pricing, and duplicate ids are rejected', () => {
  assert.throws(() => validateRoutingConfig(config({ models: [local, local] })), /Duplicate/);
  assert.throws(() => validateRoutingConfig(config({ models: [{ ...local, pricing: {
    inputPerMillionUsd: -1, outputPerMillionUsd: 0,
  }}] })), /pricing/);
  assert.throws(() => validateRoutingConfig(config({ models: [{
    ...local, qualityByTask: { debug: { successRate: 1.2, samples: 1, evidence: 'x' } },
  }] })), /Quality/);
});

test('accepts configured model selectors with Ollama tags and provider prefixes', () => {
  const model = { ...local, id: 'ollama/qwen2.5:3b' };
  const result = selectModel(config({ models: [model] }));
  assert.equal(result.selected.modelId, 'ollama/qwen2.5:3b');
  assert.throws(() => selectModel(config({ models: [{ ...local, id: '--yolo' }] })), /model.id/);
});

test('rejects non-string provider identifiers before applying provider policy', () => {
  assert.throws(() => selectModel(config({
    models: [{ ...local, provider: [local.provider] }],
    policy: { blockedProviders: [local.provider] },
  })), /model.provider/);
});

test('requires explicit quality evidence even for inherited property names', () => {
  const task = { ...config().task, kind: 'constructor' };
  const policy = { requireQualityEvidence: true };
  assert.equal(selectModel(config({ task, policy })).selected, null);
  const model = { ...local, qualityByTask: { constructor: local.qualityByTask.debug } };
  assert.equal(selectModel(config({ task, policy, models: [model] })).selected.modelId, local.id);
});
