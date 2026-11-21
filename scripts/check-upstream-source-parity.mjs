/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Pin-based source audit: verify no original Qwen Code source files were removed
 * or silently replaced. This does not establish runtime equivalence.
 */
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const ROOT = resolve(fileURLToPath(new URL('../', import.meta.url)));
const UPSTREAM = 'QwenLM/qwen-code';
const SNAPSHOT = '86d8ada7e1282a65f3a80c6ffbc5b383aa9aba75';
const INTENTIONAL_OVERRIDES = new Set([
  '.gitignore',
  'README.md',
  'package.json',
  'packages/cli/package.json',
  'packages/cli/src/ui/components/AppHeader.test.tsx',
  'packages/cli/src/ui/components/AsciiArt.ts',
  'packages/cli/src/ui/components/Header.test.tsx',
  'packages/cli/src/ui/components/Header.tsx',
]);

async function fetchTree(ref) {
  const url = 'https://api.github.com/repos/' + UPSTREAM + '/git/trees/' + ref;
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'forgeai-upstream-source-audit',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
  }
  const response = await fetch(url, { headers });
  if (!response.ok) {
    throw new Error('GitHub tree request failed (' + response.status + '): ' + url);
  }
  return response.json();
}

function currentTrackedFiles() {
  const buffer = execFileSync('git', ['ls-tree', '-r', '-z', 'HEAD'], {
    cwd: ROOT,
    maxBuffer: 32 * 1024 * 1024,
  });
  const files = new Map();
  for (const entry of buffer.toString('utf8').split('\0')) {
    if (!entry) continue;
    const match = entry.match(/^([0-7]{6}) blob ([0-9a-f]{40})\t(.+)$/);
    if (!match) throw new Error('Unrecognized git tree entry: ' + entry.slice(0, 100));
    files.set(match[3], { mode: match[1], sha: match[2] });
  }
  return files;
}

async function main() {
  const upstream = await fetchTree(SNAPSHOT + '?recursive=1');
  if (upstream.truncated) throw new Error('Upstream tree response was truncated; audit cannot pass');
  const ours = currentTrackedFiles();
  const missing = [];
  const unexpectedlyChanged = [];
  const intentional = [];
  const modeDifferences = [];

  const sourceFiles = upstream.tree.filter((item) => item.type === 'blob');
  for (const entry of sourceFiles) {
    const path = entry.path;
    const actual = ours.get(path);
    if (!actual) {
      missing.push(path);
    } else if (actual.sha !== entry.sha) {
      (INTENTIONAL_OVERRIDES.has(path) ? intentional : unexpectedlyChanged).push(path);
    }
    if (actual && actual.mode !== entry.mode) modeDifferences.push(path);
  }

  console.log('Pinned Qwen source commit: ' + SNAPSHOT);
  const upstreamNames = new Set(sourceFiles.map((item) => item.path));
  const forgeOnlyFiles = [...ours.keys()].filter((path) => !upstreamNames.has(path));
  console.log('Upstream tracked files: ' + sourceFiles.length);
  console.log('ForgeAI tracked files: ' + ours.size);
  console.log('ForgeAI-only additional files: ' + forgeOnlyFiles.length);
  console.log('Intentional ForgeAI overrides: ' + intentional.length);
  console.log('Missing upstream source files: ' + missing.length);
  console.log('Unexpected content differences: ' + unexpectedlyChanged.length);
  console.log('Incorrect Git file modes: ' + modeDifferences.length);
  for (const path of [...missing, ...unexpectedlyChanged, ...modeDifferences].slice(0, 40)) {
    console.error('  ' + path);
  }

  if (missing.length || unexpectedlyChanged.length || modeDifferences.length) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
