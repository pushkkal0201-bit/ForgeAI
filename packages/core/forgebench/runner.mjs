/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * ForgeBench opt-in check runner. Pinned Git worktrees + restricted offline Docker.
 * This evaluates existing candidate revisions; it does not run coding agents.
 */
import { promises as fs } from 'node:fs';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { evaluateBenchmark } from './index.mjs';

const GIT_SHA = /^[a-f0-9]{40}$/;
const IMAGE = /^[a-z0-9][a-z0-9./_:-]*@sha256:[a-f0-9]{64}$/;
const ID = /^[A-Za-z][A-Za-z0-9_-]{0,63}$/;
const LOG_LIMIT = 64 * 1024;
const DEFAULT_TIMEOUT = 90_000;
const MAX_TIMEOUT = 600_000;

export function validateRunPlan(plan) {
  if (!plan || plan.version !== 1 || !ID.test(plan.baseline ?? '') ||
      !ID.test(plan.candidate ?? '') || plan.baseline === plan.candidate ||
      typeof plan.suite !== 'string' || !plan.suite.trim() ||
      typeof plan.datasetRef !== 'string' || !plan.datasetRef.trim() ||
      typeof plan.repository !== 'string' || !plan.repository.trim() ||
      !IMAGE.test(plan.image ?? '') ||
      !Array.isArray(plan.tasks) || !plan.tasks.length || plan.tasks.length > 25) {
    throw new Error('Invalid ForgeBench runner plan; pinned image and 1-25 tasks required.');
  }
  const ids = new Set();
  for (const task of plan.tasks) {
    if (!task || !ID.test(task.id ?? '') || ids.has(task.id) ||
        !GIT_SHA.test(task.revision ?? '') ||
        !task.revisions || !GIT_SHA.test(task.revisions[plan.baseline] ?? '') ||
        !GIT_SHA.test(task.revisions[plan.candidate] ?? '') ||
        !Array.isArray(task.checks) || task.checks.length < 2 ||
        task.checks.length > 20) {
      throw new Error('Task requires unique id, pinned revisions and 2-20 checks.');
    }
    ids.add(task.id);
    const names = new Set();
    const kinds = new Set();
    for (const check of task.checks) {
      if (!check || !ID.test(check.name ?? '') ||
          names.has(check.name) || !['acceptance', 'regression'].includes(check.kind) ||
          !Array.isArray(check.argv) || check.argv.length < 1 ||
          check.argv.length > 32 ||
          !check.argv.every(arg => typeof arg === 'string' && arg.length > 0 && arg.length < 4096) ||
          (check.timeoutMs !== undefined &&
           (!Number.isSafeInteger(check.timeoutMs) || check.timeoutMs < 100 ||
            check.timeoutMs > MAX_TIMEOUT))) {
        throw new Error('Invalid runner check: expected unique name, kind, argv and bounded timeout.');
      }
      names.add(check.name);
      kinds.add(check.kind);
    }
    if (!kinds.has('acceptance') || !kinds.has('regression')) {
      throw new Error('Each task requires acceptance and regression checks.');
    }
  }
  return plan;
}

export function isLocalDockerEndpoint(endpoint) {
  return typeof endpoint === 'string' && /^(?:unix:\/\/|npipe:\/\/)/.test(endpoint);
}

export function dockerArgs(image, checkout, check, containerName) {
  if (!IMAGE.test(image) || !ID.test(check.name) ||
      !Array.isArray(check.argv) || check.argv.length === 0 ||
      !/^forgebench-[a-f0-9]{16}$/.test(containerName)) {
    throw new Error('Invalid Docker execution inputs.');
  }
  return [
    'run', '--rm', '--pull=never',
    '--name', containerName,
    '--network', 'none', '--read-only',
    '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges',
    '--pids-limit', '128', '--memory', '2g', '--cpus', '2',
    '--user', String(typeof process.getuid === 'function' ? process.getuid() : 1000) + ':' +
      String(typeof process.getgid === 'function' ? process.getgid() : 1000),
    '--tmpfs', '/tmp:rw,noexec,nosuid,nodev,size=128m',
    '--mount', 'type=bind,source=' + checkout + ',target=/workspace',
    '--workdir', '/workspace',
    image, ...check.argv,
  ];
}

async function capture(executable, args, options = {}) {
  const started = Date.now();
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT;
  const bufferOut = [];
  const bufferErr = [];
  let bytesOut = 0, bytesErr = 0, truncated = false, timedOut = false, spawnError = null;
  const result = await new Promise(resolve => {
    const child = spawn(executable, args, {
      cwd: options.cwd, shell: false, windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    function write(buffers, value, kind) {
      const chunk = Buffer.isBuffer(value) ? value : Buffer.from(value);
      const have = kind === 'stdout' ? bytesOut : bytesErr;
      const remaining = Math.max(0, LOG_LIMIT - have);
      if (chunk.length > remaining) truncated = true;
      if (remaining) buffers.push(chunk.subarray(0, remaining));
      if (kind === 'stdout') bytesOut += Math.min(chunk.length, remaining);
      else bytesErr += Math.min(chunk.length, remaining);
    }
    child.stdout?.on('data', chunk => write(bufferOut, chunk, 'stdout'));
    child.stderr?.on('data', chunk => write(bufferErr, chunk, 'stderr'));
    child.once('error', error => { spawnError = error; });
    const timer = setTimeout(() => { timedOut = true; child.kill('SIGKILL'); }, timeoutMs);
    child.once('close', (exitCode, signal) => {
      clearTimeout(timer);
      resolve({ exitCode: Number.isInteger(exitCode) ? exitCode : null, signal: signal ?? null });
    });
  });
  return {
    exitCode: timedOut || spawnError ? null : result.exitCode,
    durationMs: Date.now() - started,
    stdout: Buffer.concat(bufferOut).toString('utf8'),
    stderr: Buffer.concat(bufferErr).toString('utf8'),
    truncated, timedOut, error: spawnError?.message ?? null,
  };
}

async function git(root, args) {
  const result = await capture('git', args, { cwd: root, timeoutMs: 30_000 });
  if (result.exitCode !== 0) {
    throw new Error('Git operation failed: ' + args.slice(0, 3).join(' ') +
      ' (' + (result.error || result.stderr.slice(0, 250)) + ')');
  }
  return result.stdout.trim();
}

async function checkContainer(image) {
  const result = await capture('docker', ['image', 'inspect', image],
    { timeoutMs: 15_000 });
  if (result.exitCode !== 0) {
    throw new Error('Pinned Docker image is not available locally. Build or load it first; no pull is attempted.');
  }
}

async function runDockerCheck(image, checkout, check) {
  const name = 'forgebench-' + randomUUID().replace(/-/g, '').slice(0, 16);
  const result = await capture('docker', dockerArgs(image, checkout, check, name), {
    timeoutMs: check.timeoutMs ?? DEFAULT_TIMEOUT,
  });
  if (result.timedOut) {
    await capture('docker', ['rm', '-f', name], { timeoutMs: 10_000 });
  }
  return {
    name: check.name,
    kind: check.kind,
    exitCode: result.exitCode,
    durationMs: result.durationMs,
    outputTruncated: result.truncated,
    stdout: result.stdout,
    stderr: result.stderr,
    error: result.error ?? (result.timedOut ? 'Docker check timed out' : null),
  };
}

export async function runBenchmarkPlan(plan, options = {}) {
  validateRunPlan(plan);
  if (options.execute !== true) {
    return {
      executed: false, image: plan.image,
      checksPlanned: plan.tasks.reduce((n, t) => n + t.checks.length * 2, 0),
      tasks: plan.tasks.map(t => ({ id: t.id, revision: t.revision, revisions: t.revisions })),
      notice: 'Preview only: --execute is required. Never run untrusted checks without reviewing the manifest.',
    };
  }

  // Never expose a worktree to a remote Docker daemon; Docker Desktop may use desktop-linux.
  if (process.env.DOCKER_HOST && !isLocalDockerEndpoint(process.env.DOCKER_HOST)) {
    throw new Error('Remote Docker hosts are not permitted.');
  }
  const context = await capture('docker', ['context', 'inspect', '--format', '{{json .Endpoints.docker.Host}}'],
    { timeoutMs: 10_000 });
  if (context.exitCode !== 0) throw new Error('Cannot inspect active Docker context.');
  let endpoint;
  try { endpoint = JSON.parse(context.stdout.trim()); } catch { endpoint = null; }
  if (!isLocalDockerEndpoint(endpoint)) throw new Error('Active Docker context must use a local socket or named pipe.');
  const root = await fs.realpath(path.resolve(plan.repository));
  const top = await git(root, ['rev-parse', '--show-toplevel']);
  if (path.resolve(top) !== path.resolve(root)) throw new Error('Repository must be a Git worktree root.');
  await checkContainer(plan.image);

  const results = [];
  const outputRunId = randomUUID().replace(/-/g, '');
  const datasetPath = '.forgeai/bench-runs-' + outputRunId + '.json';
  const taskSnapshots = [];
  for (const task of plan.tasks) {
    const original = await git(root, ['rev-parse', '--verify', task.revision + '^{commit}']);
    if (original !== task.revision) throw new Error('Task base commit did not match pinned revision.');
    for (const contender of [plan.baseline, plan.candidate]) {
      const revision = task.revisions[contender];
      const full = await git(root, ['rev-parse', '--verify', revision + '^{commit}']);
      if (full !== revision) throw new Error('Task contender revision did not match pinned commit.');
      const anc = await capture('git',
        ['merge-base', '--is-ancestor', task.revision, revision],
        { cwd: root, timeoutMs: 10_000 });
      if (anc.exitCode !== 0) throw new Error('Contender revision does not descend from the task base commit.');
      const parent = await fs.mkdtemp(path.join(tmpdir(), 'forgebench-'));
      const checkout = path.join(parent, 'checkout');
      let worktreeAdded = false;
      try {
        await git(root, ['worktree', 'add', '--detach', checkout, revision]);
        worktreeAdded = true;
        const checks = [];
        let durationMs = 0;
        for (const check of task.checks) {
          const outcome = await runDockerCheck(plan.image, checkout, check);
          durationMs += outcome.durationMs;
          checks.push(outcome);
        }
        const evidenceRef = 'file:' + datasetPath + '#' + task.id + ':' + contender;
        results.push({
          taskId: task.id, contender, evidenceRef,
          checks: checks.map(x => ({ name:x.name, kind:x.kind, exitCode:x.exitCode })),
          durationMs,
          costUsd: null, inputTokens: null, outputTokens: null,
        });
        taskSnapshots.push({ taskId: task.id, contender, revision, evidenceRef, checks });
      } finally {
        if (worktreeAdded) {
          await git(root, ['worktree', 'remove', '--force', checkout]).catch(() => {});
        }
        await fs.rm(parent, { recursive: true, force: true });
      }
    }
  }
  const dataset = {
    version: 1, suite: plan.suite,
    synthetic: false, datasetRef: plan.datasetRef,
    baseline: plan.baseline, candidate: plan.candidate,
    tasks: plan.tasks.map(({id,revision}) => ({ id, revision, repository: root })),
    runs: results,
  };
  const report = evaluateBenchmark(dataset);
  const dir = path.join(root, '.forgeai');
  try {
    const st = await fs.lstat(dir);
    if (!st.isDirectory() || st.isSymbolicLink()) throw new Error('.forgeai must be a regular directory');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await fs.mkdir(dir, { mode: 0o700 });
  }
  const target = path.join(root, datasetPath);
  const temp = target + '.tmp';
  try {
    await fs.writeFile(temp, JSON.stringify({ dataset, report, taskSnapshots }, null, 2) + '\n',
      { flag: 'wx', mode: 0o600 });
    await fs.rename(temp, target);
  } finally { await fs.rm(temp, { force: true }).catch(() => {}); }
  return {
    executed: true, datasetPath: target,
    report, observedChecks: taskSnapshots.reduce((n, item) => n + item.checks.length, 0),
    notice: 'Evidence records are locally generated but not independently audited. Docker containers are isolated, not a security boundary for malicious code.',
  };
}
