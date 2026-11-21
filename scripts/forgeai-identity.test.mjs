/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * ForgeAI-specific repository integrity tests; no external dependencies.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');

test('project and CLI metadata use ForgeAI repository', () => {
  const pkg = JSON.parse(read('package.json'));
  const cli = JSON.parse(read('packages/cli/package.json'));
  const url = 'git+https://github.com/pushkkal0201-bit/ForgeAI.git';
  assert.equal(pkg.repository.url, url);
  assert.equal(cli.repository.url, url);
  assert.equal(cli.description, 'ForgeAI CLI');
  assert.equal(cli.bin.forgeai, cli.bin.qwen);
  assert.equal(pkg.scripts.forgeai, 'node scripts/start.js');
});

test('terminal default branding is ForgeAI', () => {
  assert.match(read('packages/cli/src/ui/components/Header.tsx'), />_ ForgeAI/);
  assert.match(read('packages/cli/src/ui/components/AsciiArt.ts'), /FORGEAI/);
});

test('source license and attribution are preserved', () => {
  assert.match(read('LICENSE'), /Apache License/);
  assert.match(read('ATTRIBUTION.md'), /QwenLM\/qwen-code/);
  assert.match(read('README.md'), /ATTRIBUTION\.md/);
  assert.match(read('assets/forgeai-banner.svg'), /<svg/);
  assert.match(read('assets/forgeai-mark.svg'), /<svg/);
  for (const name of ['forgeai-engineering-loop.svg', 'forgeai-source-map.svg', 'forgeai-evidence-model.svg']) {
    assert.match(read('assets/' + name), /<svg/);
    assert.match(read('README.md'), new RegExp(name.replaceAll('.', '\\.')));
  }
});

test('ForgeAI feature documentation references executable tools', () => {
  assert.match(read('docs/forgeai/roadmap.md'), /ForgeGraph/);
  assert.match(read('README.md'), /ForgeGraph/);
  assert.match(read('README.md'), /ForgeVerify/);
  assert.match(read('README.md'), /ForgeRouter/);
  assert.match(read('README.md'), /ForgeBench/);
  assert.ok((read('README.md').match(/~~~mermaid/g) || []).length >= 10, 'README should include detailed architecture diagrams');
  assert.match(read('docs/forgeai/forgegraph.md'), /ForgeGraph/);
  assert.match(read('docs/forgeai/verification.md'), /ForgeVerify/);
  const pkg = JSON.parse(read('package.json'));
  assert.match(pkg.scripts.forgeimpact, /forgeimpact/);
  assert.match(pkg.scripts.forgeverify, /forgeverify/);
  assert.match(pkg.scripts.forgerouter, /forgerouter/);
  assert.match(pkg.scripts.forgebench, /forgebench/);
  assert.match(read("docs/forgeai/model-evaluation.md"), /ForgeRouter/);
});
