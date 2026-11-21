#!/usr/bin/env node
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { launchRoutedSession } from './runtime.mjs';

function help() {
  console.log('ForgeRouter live bridge — default: preview only');
  console.log(' npm run forgerouter:launch -- --config router.json [--cwd project] [--prompt-file prompt.txt]');
  console.log(' npm run forgerouter:launch -- --config router.json --execute [--allow-remote]');
  console.log(' Use --allow-sensitive-remote as well for sensitive remote tasks.');
  console.log(' Interactive launch retains normal approval prompts. --prompt-file uses plan-only mode.');
}
function parse(argv) {
  const opts = { config: null, workingDirectory: process.cwd(), promptFile: null,
    execute: false, approveRemote: false, approveSensitiveRemote: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (['--config', '--cwd', '--prompt-file'].includes(arg)) {
      if (!argv[i + 1] || argv[i + 1].startsWith('--')) {
        throw new Error(arg + ' requires a value.');
      }
      const key = arg === '--config' ? 'config' :
        arg === '--cwd' ? 'workingDirectory' : 'promptFile';
      opts[key] = argv[++i];
    } else if (arg === '--execute') opts.execute = true;
    else if (arg === '--allow-remote') opts.approveRemote = true;
    else if (arg === '--allow-sensitive-remote') opts.approveSensitiveRemote = true;
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else throw new Error('Unknown argument: ' + arg);
  }
  if (!opts.help && !opts.config) throw new Error('--config is required.');
  return opts;
}

async function main() {
  const opts = parse(process.argv.slice(2));
  if (opts.help) return help();
  const config = JSON.parse(await readFile(path.resolve(opts.config), 'utf8'));
  const result = await launchRoutedSession(config, opts);
  if (!result.decision.selected) {
    console.error('No eligible model: ' + result.reason);
    process.exitCode = 2;
    return;
  }
  console.log('ForgeRouter selected ' + result.decision.selected.modelId +
    ' (' + result.decision.selected.locality + ')');
  if (!result.allowed) {
    console.error('Launch blocked: ' + result.reason);
    process.exitCode = 2;
    return;
  }
  if (!result.launched) {
    console.log('Dry run: no model invoked or data transferred.');
    console.log('Model: ' + result.decision.selected.modelId);
    console.log('Mode: ' + result.launch.mode);
    console.log('Working directory: ' + result.launch.workingDirectory);
    console.log('Add --execute to launch with the existing ForgeAI authentication and approval checks.');
  } else {
    process.exitCode = result.exitCode;
  }
}
main().catch(error => {
  console.error('ForgeRouter launch error: ' + error.message);
  process.exitCode = 1;
});
