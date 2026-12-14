/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * ForgeRouter: deterministic, policy-gated model selection.
 * This module performs no inference, network calls, credential reads, or execution.
 */
const SCHEMA_VERSION = 1;
const SENSITIVITIES = new Set(['public', 'internal', 'confidential']);
const LOCALITIES = new Set(['local', 'remote']);
const IDENTIFIER = /^[A-Za-z][A-Za-z0-9_.-]{0,79}$/;
const MODEL_IDENTIFIER = /^[A-Za-z0-9\[][A-Za-z0-9_.:\/\[\] ()-]{0,127}$/;
const DEFAULT_WEIGHTS = Object.freeze({ quality: 0.6, cost: 0.25, latency: 0.15 });

function finiteNonnegative(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}
function uniqueStrings(value) {
  return Array.isArray(value) && value.every(x => typeof x === 'string' && x.length > 0) &&
    new Set(value).size === value.length;
}
function requireId(value, name) {
  if (typeof value !== 'string' || !IDENTIFIER.test(value)) throw new Error('Invalid ' + name);
}
function validateTask(task) {
  if (!task || typeof task !== 'object') throw new Error('Missing routing task');
  requireId(task.id, 'task.id');
  requireId(task.kind, 'task.kind');
  if (!SENSITIVITIES.has(task.sensitivity)) throw new Error('Invalid task sensitivity');
  for (const key of ['estimatedInputTokens', 'estimatedOutputTokens']) {
    if (!Number.isSafeInteger(task[key]) || task[key] < 0) throw new Error('Invalid task ' + key);
  }
  if (!uniqueStrings(task.requiredCapabilities ?? [])) throw new Error('Invalid task capabilities');
  if (task.maxCostUsd !== undefined && !finiteNonnegative(task.maxCostUsd)) {
    throw new Error('Invalid task maxCostUsd');
  }
  if (task.maxLatencyMs !== undefined && !finiteNonnegative(task.maxLatencyMs)) {
    throw new Error('Invalid task maxLatencyMs');
  }
}
function validateModel(model) {
  if (!model || typeof model !== 'object') throw new Error('Invalid model');
  // CLI model selectors may include provider prefixes, slashes and Ollama tags.
  if (typeof model.id !== 'string' || !MODEL_IDENTIFIER.test(model.id) || model.id.trim() !== model.id) {
    throw new Error('Invalid model.id');
  }
  requireId(model.provider, 'model.provider');
  if (!LOCALITIES.has(model.locality)) throw new Error('Invalid model locality');
  if (!Number.isSafeInteger(model.contextTokens) || model.contextTokens <= 0) {
    throw new Error('Invalid contextTokens for ' + model.id);
  }
  if (!uniqueStrings(model.capabilities)) throw new Error('Invalid capabilities for ' + model.id);
  if (model.pricing !== undefined && (
    !model.pricing || !finiteNonnegative(model.pricing.inputPerMillionUsd) ||
    !finiteNonnegative(model.pricing.outputPerMillionUsd)
  )) throw new Error('Invalid pricing for ' + model.id);
  if (model.estimatedLatencyMs !== undefined && !finiteNonnegative(model.estimatedLatencyMs)) {
    throw new Error('Invalid estimated latency for ' + model.id);
  }
  for (const [kind, measurement] of Object.entries(model.qualityByTask ?? {})) {
    requireId(kind, 'quality task kind');
    if (!measurement || !finiteNonnegative(measurement.successRate) ||
      measurement.successRate > 1 || !Number.isSafeInteger(measurement.samples) ||
      measurement.samples < 1 || typeof measurement.evidence !== 'string' ||
      !measurement.evidence.trim()) {
      throw new Error('Quality entries need a rate, sample count and evidence reference');
    }
  }
}
export function validateRoutingConfig(config) {
  if (!config || typeof config !== 'object' || config.version !== SCHEMA_VERSION ||
      !Array.isArray(config.models) || config.models.length === 0 ||
      config.models.length > 100) {
    throw new Error('ForgeRouter requires version: 1 and 1-100 models');
  }
  validateTask(config.task);
  const ids = new Set();
  for (const model of config.models) {
    validateModel(model);
    if (ids.has(model.id)) throw new Error('Duplicate model id: ' + model.id);
    ids.add(model.id);
  }
  const policy = config.policy ?? {};
  if (typeof policy !== 'object' || policy === null || Array.isArray(policy)) {
    throw new Error('Invalid policy');
  }
  if (policy.allowRemoteForSensitive !== undefined &&
      typeof policy.allowRemoteForSensitive !== 'boolean') {
    throw new Error('Invalid allowRemoteForSensitive policy');
  }
  if (policy.requireQualityEvidence !== undefined &&
      typeof policy.requireQualityEvidence !== 'boolean') {
    throw new Error('Invalid requireQualityEvidence policy');
  }
  if (!uniqueStrings(policy.blockedProviders ?? [])) throw new Error('Invalid blockedProviders');
  if (policy.allowedProviders !== undefined && !uniqueStrings(policy.allowedProviders)) {
    throw new Error('Invalid allowedProviders');
  }
  const weights = policy.weights ?? DEFAULT_WEIGHTS;
  if (!['quality', 'cost', 'latency'].every(k => finiteNonnegative(weights[k])) ||
      weights.quality + weights.cost + weights.latency <= 0) {
    throw new Error('Invalid routing weights');
  }
  return config;
}

export function selectModel(config) {
  validateRoutingConfig(config);
  const { task, models } = config;
  const policy = config.policy ?? {};
  const weights = policy.weights ?? DEFAULT_WEIGHTS;
  const candidates = [];
  const rejected = [];
  for (const model of models) {
    const reasons = [];
    const localOnly = task.sensitivity !== 'public' &&
      policy.allowRemoteForSensitive !== true;
    if (localOnly && model.locality !== 'local') {
      reasons.push('sensitive code requires local-only routing by policy');
    }
    if ((policy.blockedProviders ?? []).includes(model.provider)) reasons.push('provider blocked');
    if (policy.allowedProviders && !policy.allowedProviders.includes(model.provider)) {
      reasons.push('provider not allowed');
    }
    const neededContext = task.estimatedInputTokens + task.estimatedOutputTokens;
    if (neededContext > model.contextTokens) reasons.push('insufficient context');
    for (const capability of task.requiredCapabilities ?? []) {
      if (!model.capabilities.includes(capability)) reasons.push('missing capability: ' + capability);
    }
    const price = model.pricing ?
      (task.estimatedInputTokens * model.pricing.inputPerMillionUsd +
       task.estimatedOutputTokens * model.pricing.outputPerMillionUsd) / 1_000_000 : null;
    if (task.maxCostUsd !== undefined &&
        (price === null || price > task.maxCostUsd)) reasons.push('unknown or over-budget cost');
    if (task.maxLatencyMs !== undefined &&
        (model.estimatedLatencyMs === undefined ||
         model.estimatedLatencyMs > task.maxLatencyMs)) reasons.push('unknown or over-limit latency');
    const evaluation = Object.hasOwn(model.qualityByTask ?? {}, task.kind)
      ? model.qualityByTask[task.kind] : undefined;
    if (policy.requireQualityEvidence && !evaluation) reasons.push('missing task quality evidence');
    if (reasons.length) {
      rejected.push({ modelId: model.id, reasons });
      continue;
    }

    // A missing evaluation is not imputed as good performance.
    const quality = evaluation?.successRate ?? 0;
    const costPenalty = price === null ? 1 : price / (price + 1);
    const latencyPenalty = model.estimatedLatencyMs === undefined ?
      1 : model.estimatedLatencyMs / (model.estimatedLatencyMs + 1000);
    const score = weights.quality * quality -
      weights.cost * costPenalty -
      weights.latency * latencyPenalty;
    candidates.push({
      modelId: model.id, provider: model.provider, locality: model.locality,
      estimatedCostUsd: price, estimatedLatencyMs: model.estimatedLatencyMs ?? null,
      quality: evaluation ? {
        successRate: evaluation.successRate, samples: evaluation.samples, evidence: evaluation.evidence,
      } : null,
      score: Number(score.toFixed(8)),
      requiresApproval: task.sensitivity !== 'public' && model.locality === 'remote',
    });
  }
  candidates.sort((a, b) => b.score - a.score || a.modelId.localeCompare(b.modelId));
  return {
    schemaVersion: SCHEMA_VERSION, taskId: task.id, taskKind: task.kind,
    sensitivity: task.sensitivity,
    selected: candidates[0] ?? null,
    alternatives: candidates.slice(1),
    rejected: rejected.sort((a, b) => a.modelId.localeCompare(b.modelId)),
    selectionMode: 'policy-scored-local-recommendation',
    executed: false,
    notes: [
      'Recommendations are estimates from caller-supplied metadata, not measured provider pricing or guarantees.',
      'No model or remote API is invoked. A remote choice involving sensitive code requires separate explicit approval.',
      'Unavailable measured task quality is not inferred. Verify data provenance before relying on a ranking.',
    ],
  };
}
