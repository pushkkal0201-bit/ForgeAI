/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * ForgeRouter opt-in live session bridge to the existing ForgeAI/Qwen runtime.
 * Never bypasses provider auth, approval mode, or project permissions.
 */
import { spawn } from 'node:child_process';
import { readFile, lstat, realpath } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { selectModel } from './index.mjs';

const SOURCE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const MAX_PROMPT_BYTES = 512 * 1024;

export function planRoutedSession(config, options = {}) {
  const decision = selectModel(config);
  if (!decision.selected) {
    return { allowed: false, reason: 'No eligible configured model', decision, launch: null };
  }
  const { selected, sensitivity } = decision;
  const isRemote = selected.locality === 'remote';
  if (options.approveSensitiveRemote && !options.approveRemote) {
    return { allowed: false, reason: '--allow-sensitive-remote also requires --allow-remote', decision, launch: null };
  }
  if (isRemote && options.approveRemote !== true) {
    return { allowed: false, reason: 'Remote provider use requires explicit --allow-remote consent', decision, launch: null };
  }
  if (isRemote && sensitivity !== 'public' && options.approveSensitiveRemote !== true) {
    return { allowed: false, reason: 'Sensitive remote routing requires separate --allow-sensitive-remote consent', decision, launch: null };
  }
  const headless = Boolean(options.promptFile);
  const args = [
    path.join(SOURCE_ROOT, 'scripts', 'start.js'),
    '--model', selected.modelId,
    '--approval-mode', headless ? 'plan' : 'default',
    ...(headless ? ['--output-format', 'json'] : []),
  ];
  return {
    allowed: true,
    reason: null,
    decision,
    launch: {
      executable: process.execPath,
      args,
      workingDirectory: options.workingDirectory ?? process.cwd(),
      mode: headless ? 'headless-plan-only' : 'interactive-confirmed',
      approvalMode: headless ? 'plan' : 'default',
      remote: isRemote,
      transfersDataToProvider: isRemote,
    },
  };
}

export async function launchRoutedSession(config, options = {}) {
  const project = await realpath(path.resolve(options.workingDirectory ?? process.cwd()));
  const result = planRoutedSession(config, { ...options, workingDirectory: project });
  if (!result.allowed) return { ...result, launched: false, exitCode: null };

  // Fail closed: plan/dry-run is the default. Approval is for launching this
  // existing CLI, not for granting unrestricted tool or credential access.
  if (options.execute !== true) return { ...result, launched: false, exitCode: null };
  let prompt = null;
  if (options.promptFile) {
    const absolutePrompt = path.resolve(options.promptFile);
    const stat = await lstat(absolutePrompt);
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > MAX_PROMPT_BYTES) {
      throw new Error('Prompt file must be a regular file of at most 512 KiB.');
    }
    prompt = await readFile(absolutePrompt, 'utf8');
    if (!prompt.trim()) throw new Error('Prompt file must not be empty.');
  }
  const launch = result.launch;
  const exitCode = await new Promise((resolve, reject) => {
    const child = spawn(launch.executable, launch.args, {
      cwd: launch.workingDirectory,
      shell: false,
      windowsHide: false,
      env: process.env,
      stdio: [prompt === null ? 'inherit' : 'pipe', 'inherit', 'inherit'],
    });
    child.once('error', reject);
    child.once('close', (code, signal) => resolve({
      code: Number.isInteger(code) ? code : 1,
      signal: signal ?? null,
    }));
    if (prompt !== null) child.stdin.end(prompt);
  });
  return { ...result, launched: true, exitCode: exitCode.code, signal: exitCode.signal };
}
