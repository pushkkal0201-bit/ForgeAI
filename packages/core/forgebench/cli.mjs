#!/usr/bin/env node
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { evaluateBenchmark } from './index.mjs';

function usage() {
  console.log('ForgeBench — offline comparison of recorded coding-task evidence');
  console.log('  npm run forgebench -- docs/forgeai/bench.example.json [--json] [--require-complete]');
  console.log('This command does not run coding agents or test commands.');
}
async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) return usage();
  const json = args.includes('--json');
  const requireComplete = args.includes('--require-complete');
  const paths = args.filter(x => x !== '--json' && x !== '--require-complete');
  if (paths.length !== 1) throw new Error('Provide one benchmark dataset JSON path');
  const dataset = JSON.parse(await readFile(resolve(paths[0]), 'utf8'));
  const report = evaluateBenchmark(dataset);
  if (json) console.log(JSON.stringify(report, null, 2));
  else {
    console.log('ForgeBench suite: ' + report.suite);
    console.log('Dataset SHA256: ' + report.datasetSha256);
    if (report.synthetic) console.log('SYNTHETIC FIXTURE — not a real model performance benchmark');
    for (const contender of [report.baseline, report.candidate]) {
      console.log(contender.modelId + ': ' + contender.passed + '/' + contender.tasks +
        ' passed; ' + contender.verifiableRuns + ' verifiable runs');
    }
    if (report.comparison.completePairedEvidence) {
      console.log('Matched completion-rate delta (candidate - baseline): ' +
        report.comparison.completionRateDelta);
    } else console.log('Matched comparison unavailable: incomplete evidence');
    console.log(report.comparison.explanation);
  }
  if (requireComplete && !report.comparison.completePairedEvidence) process.exitCode = 2;
}
main().catch(error => {
  console.error('ForgeBench error: ' + error.message);
  process.exitCode = 1;
});
