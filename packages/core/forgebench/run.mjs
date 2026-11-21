#!/usr/bin/env node
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { runBenchmarkPlan } from './runner.mjs';

function help() {
  console.log('ForgeBench run — evaluate pinned baseline/candidate Git revisions in restricted Docker.');
  console.log('  npm run forgebench:run -- docs/forgeai/bench-run.example.json');
  console.log('  npm run forgebench:run -- manifest.json --execute [--json]');
  console.log('Default is preview-only. --execute requires a local pinned image and Docker.');
}
async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) return help();
  const execute = args.includes('--execute');
  const json = args.includes('--json');
  const positionals = args.filter(a => a !== '--execute' && a !== '--json');
  if (positionals.length !== 1) throw new Error('Specify exactly one manifest path.');
  const file = path.resolve(positionals[0]);
  const data = JSON.parse(await readFile(file, 'utf8'));
  const result = await runBenchmarkPlan(data, { execute });
  if (json) console.log(JSON.stringify(result, null, 2));
  else if (!result.executed) {
    console.log('ForgeBench preview: ' + result.tasks.length + ' tasks, ' +
      result.checksPlanned + ' checks across 2 contenders.');
    console.log(result.notice);
  } else {
    console.log('Checks executed; evidence written to ' + result.datasetPath);
    console.log('Matched task comparison complete: ' + result.report.comparison.completePairedEvidence);
    console.log(result.notice);
    if (!result.report.comparison.completePairedEvidence) process.exitCode = 2;
  }
}
main().catch(e => { console.error('ForgeBench runner error: ' + e.message); process.exitCode = 1; });
