/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, mkdir, symlink } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { validateManifest, verifyManifest, saveReport } from './index.mjs';

async function fixture(t) {
  const root = await mkdtemp(path.join(tmpdir(), 'forgeverify-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
}
const requirement = (ids) => [{ id: 'R1', description: 'The code passes validation', checks: ids }];
const command = (id, code) => ({ id, command: process.execPath, args: ['-e', code] });

test('validates manifest shape and rejects duplicated check IDs', () => {
  assert.throws(() => validateManifest({ version: 0 }), /version: 1/);
  assert.throws(
    () => validateManifest({ version: 1, checks: [command('a', ''), command('a', '')], requirements: requirement(['a']) }),
    /duplicate/,
  );
});

test('records passed and failed checks with actual exit codes', async (t) => {
  const root = await fixture(t);
  const report = await verifyManifest({
    version: 1,
    checks: [
      command('pass', 'process.stdout.write("ok"); process.exit(0)'),
      command('fail', 'process.stderr.write("bad"); process.exit(7)'),
    ],
    requirements: [
      { id: 'OK', description: 'Works', checks: ['pass'] },
      { id: 'FAIL', description: 'Does not work', checks: ['fail'] },
    ],
  }, root);
  assert.equal(report.status, 'failed');
  assert.equal(report.checks[0].status, 'passed');
  assert.equal(report.checks[0].stdout, 'ok');
  assert.equal(report.checks[1].exitCode, 7);
  assert.equal(report.checks[1].status, 'failed');
  assert.equal(report.requirements[0].status, 'passed');
  assert.equal(report.requirements[1].status, 'failed');
});

test('distinguishes skipped and missing evidence', async (t) => {
  const root = await fixture(t);
  const report = await verifyManifest({
    version: 1,
    checks: [{ id: 'later', skip: true, reason: 'Requires approval' }],
    requirements: [
      { id: 'R1', description: 'Later', checks: ['later'] },
      { id: 'R2', description: 'Absent', checks: ['missing'] },
    ],
  }, root);
  assert.equal(report.checks[0].status, 'not_run');
  assert.equal(report.requirements[0].status, 'not_run');
  assert.equal(report.requirements[1].status, 'not_verifiable');
  assert.deepEqual(report.requirements[1].missingChecks, ['missing']);
  assert.equal(report.status, 'not_verifiable');
});

test('refuses cwd escaping through a symlink', async (t) => {
  if (process.platform === 'win32') return;
  const root = await fixture(t);
  const outside = await mkdtemp(path.join(tmpdir(), 'forgeverify-outside-'));
  t.after(() => rm(outside, { recursive: true, force: true }));
  await symlink(outside, path.join(root, 'link'));
  const report = await verifyManifest({
    version: 1,
    checks: [{ ...command('notAllowed', 'process.exit(0)'), cwd: 'link' }],
    requirements: requirement(['notAllowed']),
  }, root);
  assert.equal(report.checks[0].status, 'not_verifiable');
});

test('persists local evidence and rejects unsafe output directory', async (t) => {
  const root = await fixture(t);
  const report = await verifyManifest({
    version: 1,
    checks: [command('pass', 'process.exit(0)')],
    requirements: requirement(['pass']),
  }, root);
  const saved = await saveReport(report, root);
  assert.equal(path.basename(saved), 'verification-latest.json');
  const result = JSON.parse(await readFile(saved, 'utf8'));
  assert.equal(result.status, 'passed');
  const second = await fixture(t);
  if (process.platform !== 'win32') {
    await rm(path.join(second, '.forgeai'), { recursive: true, force: true });
    await symlink(root, path.join(second, '.forgeai'));
    await assert.rejects(saveReport(report, second), /real directory/);
  }
});

test('caps logs and marks truncated output', async (t) => {
  const root = await fixture(t);
  const report = await verifyManifest({
    version: 1,
    checks: [command('large', 'process.stdout.write("x".repeat(100000))')],
    requirements: requirement(['large']),
  }, root);
  assert.equal(report.status, 'passed');
  assert.equal(report.checks[0].stdout.length, 65536);
  assert.equal(report.checks[0].outputTruncated, true);
});

test('times out runaway checks and records failure', async (t) => {
  const root = await fixture(t);
  const report = await verifyManifest({
    version: 1,
    checks: [{ ...command('slow', 'setTimeout(() => {}, 5000)'), timeoutMs: 150 }],
    requirements: requirement(['slow']),
  }, root);
  assert.equal(report.status, 'failed');
  assert.match(report.checks[0].reason, /Timed out/);
});

test('rejects missing and non-string identifiers before running checks', () => {
  for (const id of [undefined, null, ['abc']]) {
    const manifest = { version: 1, checks: [command('abc', '')], requirements: requirement(['abc']) };
    assert.throws(() => validateManifest({ ...manifest, checks: [command(id, '')] }), /identifier/);
    assert.throws(() => validateManifest({
      ...manifest, requirements: [{ ...manifest.requirements[0], id }],
    }), /unique ids/);
  }
});
