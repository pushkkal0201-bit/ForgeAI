#!/usr/bin/env node
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { selectModel } from './index.mjs';

function usage() {
  console.log('ForgeRouter — offline, policy-based model recommendation');
  console.log('  npm run forgerouter -- docs/forgeai/router.example.json [--json]');
  console.log('This command never sends code or calls model APIs.');
}
async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) return usage();
  const json = args.includes('--json');
  const positionals = args.filter(x => x !== '--json');
  if (positionals.length !== 1) throw new Error('Provide one JSON configuration file');
  const config = JSON.parse(await readFile(resolve(positionals[0]), 'utf8'));
  const result = selectModel(config);
  if (json) console.log(JSON.stringify(result, null, 2));
  else if (!result.selected) {
    console.log('ForgeRouter: no eligible models for task ' + result.taskId);
    for (const r of result.rejected) console.log('  ' + r.modelId + ': ' + r.reasons.join(', '));
  } else {
    console.log('ForgeRouter recommendation: ' + result.selected.modelId +
      ' (' + result.selected.locality + ')');
    console.log('Estimated cost USD: ' +
      (result.selected.estimatedCostUsd ?? 'unknown'));
    console.log('Measured quality evidence: ' +
      (result.selected.quality?.evidence ?? 'not supplied'));
    if (result.selected.requiresApproval) {
      console.log('Requires explicit approval before remote use of sensitive data.');
    }
    console.log('No model was invoked.');
  }
  if (!result.selected) process.exitCode = 2;
}
main().catch(error => {
  console.error('ForgeRouter error: ' + error.message);
  process.exitCode = 1;
});
