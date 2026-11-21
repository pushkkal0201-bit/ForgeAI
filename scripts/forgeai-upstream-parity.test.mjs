/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Source-structure parity guards. These assert availability, not runtime
 * equivalence or passing external-provider integrations.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pathExists = (relative) => existsSync(resolve(root, relative));
const expectPaths = (paths) => {
  for (const path of paths) {
    assert.ok(pathExists(path), `Missing retained source or test asset: ${path}`);
  }
};

test('all 23 upstream Qwen Code packages remain available', () => {
  const packages = [
    'acp-bridge', 'audio-capture', 'browser-use', 'channels',
    'chrome-extension', 'cli', 'core', 'cua-driver', 'desktop',
    'live-host', 'managed-agent-server', 'mobile-mcp', 'mobile-shell',
    'network-policy', 'node-repl', 'qwen-live', 'sdk-java',
    'sdk-python', 'sdk-typescript', 'vscode-ide-companion',
    'web-shell', 'web-templates', 'zed-extension',
  ];
  assert.equal(packages.length, 23);
  expectPaths(packages.map((name) => `packages/${name}`));
});

test('Qwen coding-agent subsystems and integration surfaces remain present', () => {
  expectPaths([
    ...[
      'agents', 'core', 'hooks', 'lsp', 'mcp', 'memory', 'models',
      'permissions', 'providers', 'sandbox', 'skills', 'subagents', 'tools'
    ].map((name) => `packages/core/src/${name}`),
    'packages/cli/src/commands',
    'packages/cli/src/ui',
    'integration-tests',
    'integrations',
    '.qwen/e2e-tests',
    '.qwen/specs',
  ]);
});

test('ForgeAI-specific tooling is preserved alongside upstream functionality', () => {
  expectPaths([
    'packages/core/forgegraph/cli.mjs',
    'packages/core/forgeimpact/cli.mjs',
    'packages/core/forgeverify/cli.mjs',
    'packages/core/forgerouter/cli.mjs',
    'packages/core/forgebench/cli.mjs',
  ]);
  const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
  const cli = JSON.parse(readFileSync(resolve(root, 'packages/cli/package.json'), 'utf8'));
  assert.equal(pkg.bin.qwen, 'scripts/cli-entry.js');
  assert.equal(cli.bin.qwen, cli.bin.forgeai);
  for (const command of ['forgegraph', 'forgeimpact', 'forgeverify', 'forgerouter', 'forgebench']) {
    assert.ok(pkg.scripts[command], `Missing independent command: ${command}`);
  }
});

test('upstream managed-runtime regression fixtures are available', () => {
  expectPaths([
    'packages/managed-agent-server/runtime-local/src/main/java/com/alibaba/qwen/code/runtimebroker/provisioning/local/LocalRuntimeProviderFactory.java',
    'packages/managed-agent-server/verification/src/test/java/com/alibaba/qwen/code/runtimebroker/provisioning/local/LocalRuntimeProviderFactoryStateDirectoryTest.java',
    'packages/managed-agent-server/verification/src/test/java/com/alibaba/qwen/code/runtimebroker/provisioning/local/LocalProcessRuntimeProvisionerStateDirectoryTest.java',
    'scripts/tests/release-branch-retry.test.js',
  ]);
});
