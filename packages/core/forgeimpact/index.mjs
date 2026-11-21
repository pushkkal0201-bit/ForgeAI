/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * ForgeImpact — dependency-based change impact assessment.
 * This is a static import graph heuristic, not a proof of runtime behavior.
 */
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { findImpact } from '../forgegraph/index.mjs';

const execFileAsync = promisify(execFile);
const TEST_PATH = /(?:^|\/)(?:__tests__\/|[^/]+\.(?:test|spec)\.[cm]?[jt]sx?$)/i;
const MAX_DIFF_BYTES = 8 * 1024 * 1024;

export function normalizeChangedPath(filename) {
  if (typeof filename !== 'string' || !filename.trim()) {
    throw new Error('Changed-file path must be nonempty text.');
  }
  const normalized = path.posix.normalize(filename.trim().replace(/\\/g, '/').replace(/^\.\/+/, ''));
  if (!normalized || normalized === '.' || normalized === '..' ||
      normalized.startsWith('../') || normalized.startsWith('/') ||
      /^[a-zA-Z]:\//.test(normalized)) {
    throw new Error('Changed-file path must be repository-relative: ' + filename);
  }
  return normalized;
}

export async function gitChangedFiles(root, base = 'HEAD') {
  if (typeof base !== 'string' || !/^[A-Za-z0-9_./^~\-]+$/.test(base) ||
      base.startsWith('-') || base.startsWith('/') || base.includes('..')) {
    throw new Error('Invalid Git base revision.');
  }
  // Git runs as a child process with shell: false. -- ends revision arguments.
  // The default includes tracked staged and unstaged modifications relative to HEAD.
  const { stdout } = await execFileAsync(
    'git',
    ['diff', '--name-only', '-z', base, '--'],
    { cwd: root, encoding: 'buffer', maxBuffer: MAX_DIFF_BYTES, windowsHide: true },
  );
  return Array.from(new Set(String(stdout).split('\0').filter(Boolean).map(normalizeChangedPath)));
}

export function analyzeImpact(graph, changedFiles) {
  if (!graph || !Array.isArray(graph.files) || !Array.isArray(graph.edges)) {
    throw new Error('ForgeImpact requires a valid ForgeGraph index.');
  }
  if (!Array.isArray(changedFiles)) {
    throw new Error('Changed files must be an array.');
  }
  const changed = [...new Set(changedFiles.map(normalizeChangedPath))].sort();
  const indexed = new Set(graph.files.map((entry) => entry.path));
  const unindexed = [];
  const affected = new Map();
  const changedTests = changed.filter((filename) => TEST_PATH.test(filename));
  for (const filename of changed) {
    if (!indexed.has(filename)) {
      unindexed.push(filename);
      continue;
    }
    for (const candidate of findImpact(graph, filename)) {
      const old = affected.get(candidate.path);
      if (!old || candidate.depth < old.depth ||
          (candidate.depth === old.depth && filename < old.via)) {
        affected.set(candidate.path, { path: candidate.path, depth: candidate.depth, via: filename });
      }
    }
  }
  const affectedFiles = [...affected.values()].sort(
    (a, b) => a.depth - b.depth || a.path.localeCompare(b.path),
  );
  const relatedTests = [...new Set([
    ...changedTests,
    ...affectedFiles.filter((candidate) => TEST_PATH.test(candidate.path)).map((candidate) => candidate.path),
  ])].sort();
  const warnings = [];
  if (unindexed.length) {
    warnings.push('Some changed files are outside the ForgeGraph index; their dependents cannot be assessed.');
  }
  if (graph.unresolved?.length) {
    warnings.push('ForgeGraph contains unresolved relative imports; impact coverage may be incomplete.');
  }
  if (changed.length === 0) {
    warnings.push('No tracked changes supplied; a Git diff does not include untracked files.');
  }
  return {
    schemaVersion: 1,
    method: 'relative-import-reverse-graph',
    changed,
    indexedChanges: changed.length - unindexed.length,
    unindexedChanges: unindexed,
    affectedFiles,
    relatedTests,
    graph: {
      indexedFiles: graph.files.length,
      importEdges: graph.edges.length,
      unresolvedImports: graph.unresolved?.length ?? 0,
    },
    warnings,
    caveat: 'Potential dependents only; no call-graph or runtime-effect guarantee. Tests are suggested, not executed.',
  };
}
