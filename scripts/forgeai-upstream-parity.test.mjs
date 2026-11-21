/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Offline feature-entrypoint presence guards; source fidelity is checked
 * separately against a pinned upstream Git tree.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const ROOT = resolve(fileURLToPath(new URL('../', import.meta.url)));
const absolute = (path) => resolve(ROOT, path);

test('all 23 original Qwen packages remain in ForgeAI', () => {
  const expected = [
    'acp-bridge', 'audio-capture', 'browser-use', 'channels', 'chrome-extension',
    'cli', 'core', 'cua-driver', 'desktop', 'live-host',
    'managed-agent-server', 'mobile-mcp', 'mobile-shell', 'network-policy',
    'node-repl', 'qwen-live', 'sdk-java', 'sdk-python', 'sdk-typescript',
    'vscode-ide-companion', 'web-shell', 'web-templates', 'zed-extension',
  ];
  assert.equal(expected.length, 23);
  for (const name of expected) {
    const path = absolute('packages/' + name);
    assert.ok(existsSync(path) && statSync(path).isDirectory(), 'missing upstream package ' + name);
  }
});

test('original Qwen agent extension and runtime entrypoints remain', () => {
  const modules = [
    'packages/core/src/agents',
    'packages/core/src/subagents',
    'packages/core/src/permissions',
    'packages/core/src/mcp',
    'packages/core/src/memory',
    'packages/core/src/skills',
    'packages/core/src/providers',
    'packages/core/src/models',
    'packages/core/src/tools',
    'packages/cli/src/commands',
    'packages/cli/src/ui',
    'packages/cli/src/config',
    'integration-tests',
    'integrations',
  ];
  for (const path of modules) {
    assert.ok(existsSync(absolute(path)), 'missing original feature entrypoint ' + path);
  }
});

test('Qwen CLI remains available alongside ForgeAI branding', () => {
  const root = JSON.parse(readFileSync(absolute('package.json'), 'utf8'));
  const cli = JSON.parse(readFileSync(absolute('packages/cli/package.json'), 'utf8'));
  assert.equal(root.bin.qwen, 'scripts/cli-entry.js');
  assert.equal(cli.bin.forgeai, cli.bin.qwen);
  assert.ok(root.scripts.forgeai);
});

test('the five ForgeAI engineering modules remain intact', () => {
  for (const name of ['forgegraph', 'forgeimpact', 'forgeverify', 'forgerouter', 'forgebench']) {
    assert.ok(existsSync(absolute('packages/core/' + name + '/index.mjs')), 'missing ForgeAI module ' + name);
  }
  assert.ok(existsSync(absolute('ATTRIBUTION.md')));
  assert.match(readFileSync(absolute('LICENSE'), 'utf8'), /Apache License/);
});
