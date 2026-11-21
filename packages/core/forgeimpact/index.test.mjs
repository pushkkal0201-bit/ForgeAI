/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { analyzeImpact, normalizeChangedPath, gitChangedFiles } from './index.mjs';

const graph = {
  files: [
    { path: 'src/core.ts' }, { path: 'src/service.ts' },
    { path: 'src/consumer.test.ts' }, { path: 'src/unrelated.ts' },
  ],
  edges: [
    { from: 'src/service.ts', to: 'src/core.ts' },
    { from: 'src/consumer.test.ts', to: 'src/service.ts' },
  ],
  unresolved: [],
};

test('reports transitive importers and related tests with depth', () => {
  const report = analyzeImpact(graph, ['src\\core.ts', 'src/core.ts']);
  assert.deepEqual(report.changed, ['src/core.ts']);
  assert.deepEqual(report.affectedFiles, [
    { path: 'src/service.ts', depth: 1, via: 'src/core.ts' },
    { path: 'src/consumer.test.ts', depth: 2, via: 'src/core.ts' },
  ]);
  assert.deepEqual(report.relatedTests, ['src/consumer.test.ts']);
  assert.equal(report.unindexedChanges.length, 0);
  assert.equal(report.method, 'relative-import-reverse-graph');
});

test('warns when changed file was not indexed', () => {
  const report = analyzeImpact(graph, ['README.md']);
  assert.deepEqual(report.unindexedChanges, ['README.md']);
  assert.equal(report.affectedFiles.length, 0);
  assert.equal(report.warnings.length, 1);
});

test('includes directly changed test files in recommendations', () => {
  const report = analyzeImpact(graph, ['src/consumer.test.ts']);
  assert.deepEqual(report.relatedTests, ['src/consumer.test.ts']);
});

test('rejects paths outside the checkout', () => {
  for (const filename of ['../secrets.ts', '/etc/passwd', 'C:\\secrets.ts', '.']) {
    assert.throws(() => normalizeChangedPath(filename), /repository-relative/);
  }
  assert.equal(normalizeChangedPath('./src/a.ts'), 'src/a.ts');
});

test('Git diff detection includes tracked worktree changes and omits untracked', async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), 'forgeimpact-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  function git(...args) {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8' });
  }
  git('init', '--quiet');
  git('config', 'user.email', 'test@example.invalid');
  git('config', 'user.name', 'ForgeImpact Test');
  await writeFile(path.join(root, 'a.ts'), 'export const a = 1;\n');
  git('add', '--', 'a.ts');
  git('commit', '--quiet', '-m', 'initial');
  await writeFile(path.join(root, 'a.ts'), 'export const a = 2;\n');
  await writeFile(path.join(root, 'untracked.ts'), 'export const b = 3;\n');
  assert.deepEqual(await gitChangedFiles(root), ['a.ts']);
  await assert.rejects(gitChangedFiles(root, '--malicious'), /Invalid Git base/);
});
