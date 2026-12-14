/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * ForgeVerify — deterministic evidence-backed validation.
 * Only explicit trusted manifest commands are executed, without a shell.
 */
import { spawn } from 'node:child_process';
import { promises as fs } from 'node:fs';
import { randomUUID } from 'node:crypto';
import path from 'node:path';

export const SCHEMA_VERSION = 1;
const MAX_LOG_BYTES = 64 * 1024;
const MAX_CHECKS = 100;
const DEFAULT_TIMEOUT_MS = 120_000;
const MAX_TIMEOUT_MS = 600_000;
const ID = /^[A-Za-z][A-Za-z0-9_-]{0,63}$/;

function nonempty(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function validateManifest(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data) || data.version !== 1) {
    throw new Error('ForgeVerify manifest requires version: 1.');
  }
  if (!Array.isArray(data.checks) || !data.checks.length ||
      data.checks.length > MAX_CHECKS || !Array.isArray(data.requirements) ||
      !data.requirements.length) {
    throw new Error('Manifest requires nonempty checks and requirements arrays (up to 100 checks).');
  }
  const checkIds = new Set();
  for (const check of data.checks) {
    if (typeof check?.id !== 'string' || !ID.test(check.id) || checkIds.has(check.id)) {
      throw new Error('Invalid or duplicate check identifier.');
    }
    checkIds.add(check.id);
    if (check.skip !== true && (!nonempty(check.command) ||
        !Array.isArray(check.args) || !check.args.every((arg) => typeof arg === 'string'))) {
      throw new Error('Executable check ' + check.id + ' needs a command and string-array args.');
    }
    if (check.cwd !== undefined && !nonempty(check.cwd)) {
      throw new Error('Check cwd must be nonempty if provided.');
    }
    if (check.timeoutMs !== undefined &&
        (!Number.isSafeInteger(check.timeoutMs) || check.timeoutMs < 100 ||
         check.timeoutMs > MAX_TIMEOUT_MS)) {
      throw new Error('Check timeoutMs must be between 100 and 600000.');
    }
  }
  const requirementIds = new Set();
  for (const requirement of data.requirements) {
    if (typeof requirement?.id !== 'string' || !ID.test(requirement.id) || requirementIds.has(requirement.id) ||
        !nonempty(requirement.description) || !Array.isArray(requirement.checks) ||
        !requirement.checks.every((checkId) => typeof checkId === 'string')) {
      throw new Error('Requirements need unique ids, descriptions, and check-id arrays.');
    }
    requirementIds.add(requirement.id);
  }
  return data;
}

function appendLog(state, chunk) {
  const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
  const available = Math.max(0, MAX_LOG_BYTES - state.length);
  if (buf.length > available) state.truncated = true;
  if (available) state.parts.push(buf.subarray(0, available));
  state.length += Math.min(available, buf.length);
}

async function runCheck(root, check) {
  const startedAt = new Date().toISOString();
  if (check.skip === true) {
    return {
      id: check.id, status: 'not_run', reason: check.reason || 'Explicitly skipped by manifest',
      startedAt, finishedAt: startedAt, durationMs: 0, exitCode: null,
      stdout: '', stderr: '', outputTruncated: false,
    };
  }
  const inputCwd = path.resolve(root, check.cwd || '.');
  let cwd;
  try {
    cwd = await fs.realpath(inputCwd);
    const relative = path.relative(root, cwd);
    if (relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) {
      throw new Error('cwd escapes the repository root');
    }
  } catch (error) {
    return {
      id: check.id, status: 'not_verifiable', reason: 'Invalid check directory: ' + error.message,
      startedAt, finishedAt: new Date().toISOString(), durationMs: 0, exitCode: null,
      stdout: '', stderr: '', outputTruncated: false,
    };
  }

  const start = Date.now();
  const stdout = { parts: [], length: 0, truncated: false };
  const stderr = { parts: [], length: 0, truncated: false };
  const timeoutMs = check.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  return await new Promise((resolve) => {
    let child;
    let timer;
    let timedOut = false;
    let launchError = null;
    try {
      child = spawn(check.command, check.args, {
        cwd, shell: false, windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (error) {
      launchError = error;
    }
    if (launchError) {
      resolve({
        id: check.id, status: 'not_verifiable', reason: launchError.message,
        startedAt, finishedAt: new Date().toISOString(), durationMs: Date.now() - start,
        exitCode: null, stdout: '', stderr: '', outputTruncated: false,
      });
      return;
    }
    child.stdout?.on('data', (part) => appendLog(stdout, part));
    child.stderr?.on('data', (part) => appendLog(stderr, part));
    child.on('error', (error) => { launchError = error; });
    timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);
    child.on('close', (exitCode, signal) => {
      clearTimeout(timer);
      const status = launchError ? 'not_verifiable' : (timedOut || exitCode !== 0 ? 'failed' : 'passed');
      resolve({
        id: check.id,
        status,
        ...(launchError ? { reason: launchError.message } : {}),
        ...(timedOut ? { reason: 'Timed out after ' + timeoutMs + ' ms' } : {}),
        startedAt,
        finishedAt: new Date().toISOString(),
        durationMs: Date.now() - start,
        exitCode: Number.isInteger(exitCode) ? exitCode : null,
        signal,
        command: check.command,
        args: check.args,
        stdout: Buffer.concat(stdout.parts).toString('utf8'),
        stderr: Buffer.concat(stderr.parts).toString('utf8'),
        outputTruncated: stdout.truncated || stderr.truncated,
      });
    });
  });
}

function aggregate(statuses) {
  if (statuses.includes('failed')) return 'failed';
  if (statuses.includes('not_verifiable')) return 'not_verifiable';
  if (statuses.includes('not_run')) return 'not_run';
  return 'passed';
}

export async function verifyManifest(manifest, directory = '.') {
  validateManifest(manifest);
  const root = await fs.realpath(path.resolve(directory));
  const startedAt = new Date().toISOString();
  const checks = [];
  for (const check of manifest.checks) {
    checks.push(await runCheck(root, check));
  }
  const checkResults = new Map(checks.map((check) => [check.id, check]));
  const requirements = manifest.requirements.map((requirement) => {
    const statuses = requirement.checks.map((id) => checkResults.get(id)?.status || 'not_verifiable');
    return {
      id: requirement.id,
      description: requirement.description,
      status: statuses.length ? aggregate(statuses) : 'not_verifiable',
      checks: requirement.checks,
      missingChecks: requirement.checks.filter((id) => !checkResults.has(id)),
    };
  });
  // A failing check may be unlinked accidentally; never report overall success.
  const status = aggregate([
    ...requirements.map((r) => r.status),
    ...checks.map((check) => check.status),
  ]);
  return {
    schemaVersion: SCHEMA_VERSION,
    root,
    startedAt,
    finishedAt: new Date().toISOString(),
    nodeVersion: process.version,
    platform: process.platform,
    status,
    requirements,
    checks,
    warning: 'Checks run with the current user privileges. Output may contain sensitive data. Review locally before sharing.',
  };
}

export async function saveReport(report, directory = '.') {
  const root = await fs.realpath(path.resolve(directory));
  const folder = path.join(root, '.forgeai');
  try {
    const st = await fs.lstat(folder);
    if (!st.isDirectory() || st.isSymbolicLink()) {
      throw new Error('.forgeai must be a real directory, not a symlink.');
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await fs.mkdir(folder, { mode: 0o700 });
  }
  const destination = path.join(folder, 'verification-latest.json');
  try {
    const st = await fs.lstat(destination);
    if (!st.isFile() || st.isSymbolicLink()) {
      throw new Error('Refusing to overwrite an unsafe verification report destination.');
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const temp = path.join(folder, 'verification-' + randomUUID() + '.tmp');
  try {
    await fs.writeFile(temp, JSON.stringify(report, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
    await fs.rename(temp, destination);
  } finally {
    await fs.rm(temp, { force: true }).catch(() => {});
  }
  return destination;
}
