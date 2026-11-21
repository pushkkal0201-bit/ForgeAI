/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * P3 integration smoke tests using explicitly synthetic fixture data.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { selectModel } from '../packages/core/forgerouter/index.mjs';
import { evaluateBenchmark } from '../packages/core/forgebench/index.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
async function fixture(filename) {
  return JSON.parse(await readFile(join(root, 'docs', 'forgeai', filename), 'utf8'));
}

test('synthetic routing fixture chooses a local model for confidential work', async () => {
  const result = selectModel(await fixture('router.example.json'));
  assert.equal(result.selected.modelId, 'demo-local');
  assert.equal(result.selected.locality, 'local');
  assert.equal(result.executed, false);
  assert.equal(result.rejected.length, 1);
  assert.match(result.rejected[0].reasons.join(' '), /local-only/);
});

test('synthetic benchmark fixture remains explicitly synthetic and matched', async () => {
  const result = evaluateBenchmark(await fixture('bench.example.json'));
  assert.equal(result.synthetic, true);
  assert.equal(result.comparison.completePairedEvidence, true);
  assert.equal(result.comparison.winningClaimAllowed, false);
  assert.equal(result.baseline.tasks, 2);
  assert.equal(result.candidate.tasks, 2);
  assert.equal(result.baseline.passed, 1);
  assert.equal(result.candidate.passed, 2);
  assert.equal(result.comparison.completionRateDelta, 0.5);
});
