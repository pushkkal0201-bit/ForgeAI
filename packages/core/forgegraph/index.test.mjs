/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, readFile, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { buildGraph, discoverFiles, parseSource, resolveLocalImport, searchSymbols, findImpact } from './index.mjs';

async function fixture(t) {
  const root = await mkdtemp(path.join(tmpdir(), 'forgegraph-'));
  t.after(() => rm(root, { force: true, recursive: true }));
  await mkdir(path.join(root, 'src'), { recursive: true });
  await writeFile(path.join(root, 'src', 'data.ts'), 'export interface User { id: string }\nexport const count = 1;\n');
  await writeFile(path.join(root, 'src', 'service.ts'), 'import type { User } from "./data.js";\nexport function getUser(): User { return { id: "1" }; }\n');
  await writeFile(path.join(root, 'src', 'consumer.ts'), 'export { getUser } from "./service";\nexport const fetchUser = () => import("./service.js");\n');
  return root;
}

test('extracts symbols and imports with source locations', () => {
  const result = parseSource('x.ts', 'import x from "./a";\nexport class Engine {}\nexport const start = () => 1;\n');
  assert.equal(result.imports[0].specifier, './a');
  assert.deepEqual(result.symbols.map((s) => [s.name, s.kind, s.line]), [
    ['Engine', 'class', 2], ['start', 'function', 3],
  ]);
});

test('resolves TS sources behind .js import specifiers', () => {
  assert.equal(resolveLocalImport('src/service.ts', './data.js', new Set(['src/data.ts'])), 'src/data.ts');
  assert.equal(resolveLocalImport('src/a.ts', '../outside.js', new Set()), null);
});

test('indexes local graph and computes transitive reverse dependencies', async (t) => {
  const root = await fixture(t);
  const graph = await buildGraph(root);
  assert.equal(graph.stats.files, 3);
  assert.equal(graph.stats.edges, 3); // service->data, consumer->service (static and dynamic deduplicated)
  assert.ok(searchSymbols(graph, 'getUser').some((entry) => entry.file === 'src/service.ts' && entry.line === 2));
  assert.deepEqual(findImpact(graph, 'src/data.ts'), [
    { path: 'src/service.ts', depth: 1 },
    { path: 'src/consumer.ts', depth: 2 },
  ]);
  const cache = JSON.parse(await readFile(path.join(root, '.forgeai', 'graph.json'), 'utf8'));
  assert.equal(cache.schemaVersion, 1);
});

test('reuses unchanged files then reparses only modified files', async (t) => {
  const root = await fixture(t);
  await buildGraph(root);
  const next = await buildGraph(root);
  assert.equal(next.stats.reused, 3);
  assert.equal(next.stats.parsed, 0);
  await writeFile(path.join(root, 'src', 'data.ts'), 'export interface User { name: string }\n');
  const modified = await buildGraph(root);
  assert.equal(modified.stats.reused, 2);
  assert.equal(modified.stats.parsed, 1);
});

test('ignores generated directories and symlinked source', async (t) => {
  const root = await fixture(t);
  await mkdir(path.join(root, 'node_modules'));
  await writeFile(path.join(root, 'node_modules', 'ignored.ts'), 'export const no = 1;');
  try {
    await symlink(path.join(root, 'src', 'data.ts'), path.join(root, 'src', 'link.ts'));
  } catch { /* Windows may require elevated privileges. */ }
  const files = await discoverFiles(root);
  assert.equal(files.length, 3);
});

test('rejects impact targets outside repository', async (t) => {
  const root = await fixture(t);
  const graph = await buildGraph(root);
  assert.throws(() => findImpact(graph, '../secrets.ts'), /inside the repository/);
  assert.throws(() => findImpact(graph, 'src/missing.ts'), /not in the index/);
});

test('does not overwrite an output-directory symlink', async (t) => {
  if (process.platform === 'win32') return;
  const root = await fixture(t);
  const external = await mkdtemp(path.join(tmpdir(), 'forgegraph-external-'));
  t.after(() => rm(external, { force: true, recursive: true }));
  await symlink(external, path.join(root, '.forgeai'));
  await assert.rejects(buildGraph(root), /regular directory/);
});
