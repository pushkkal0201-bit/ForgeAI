#!/usr/bin/env node
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { buildGraph } from '../forgegraph/index.mjs';
import { analyzeImpact, gitChangedFiles } from './index.mjs';

function usage() {
  console.log('ForgeImpact — evaluate tracked changes against the ForgeGraph import index');
  console.log('  npm run forgeimpact -- --base HEAD [--root directory] [--json]');
  console.log('  npm run forgeimpact -- --files src/a.ts src/b.ts [--root directory] [--json]');
  console.log('Default: compare tracked staged + unstaged changes to HEAD.');
  console.log('Untracked, deleted, and unindexed files may have incomplete dependency coverage.');
}

function parseArgs(args) {
  const result = { root: '.', base: 'HEAD', files: null, json: false };
  let explicitBase = false;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--json') result.json = true;
    else if (arg === '--root') {
      if (!args[i + 1]) throw new Error('--root needs a directory.');
      result.root = args[++i];
    } else if (arg === '--base') {
      if (!args[i + 1]) throw new Error('--base needs a Git ref.');
      result.base = args[++i];
      explicitBase = true;
    } else if (arg === '--files') {
      if (result.files) throw new Error('--files can be supplied only once.');
      result.files = [];
      while (args[i + 1] && !args[i + 1].startsWith('--')) result.files.push(args[++i]);
    } else if (arg === '--help' || arg === '-h') {
      result.help = true;
    } else throw new Error('Unknown argument: ' + arg);
  }
  if (result.files && explicitBase) throw new Error('Use either --files or --base, not both.');
  if (result.files && !result.files.length) throw new Error('--files needs one or more repository-relative paths.');
  return result;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) return usage();
  const graph = await buildGraph(opts.root);
  const files = opts.files ?? await gitChangedFiles(graph.root, opts.base);
  const report = analyzeImpact(graph, files);
  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }
  console.log('ForgeImpact: ' + report.changed.length + ' changed files; ' +
              report.affectedFiles.length + ' potential import dependents.');
  for (const file of report.affectedFiles) {
    console.log('  ' + file.path + ' (depth ' + file.depth + ', via ' + file.via + ')');
  }
  console.log('Related indexed tests: ' + report.relatedTests.length);
  for (const testFile of report.relatedTests) console.log('  ' + testFile);
  for (const warning of report.warnings) console.warn('Warning: ' + warning);
  console.log(report.caveat);
}
main().catch((error) => {
  console.error('ForgeImpact error: ' + error.message);
  process.exitCode = 1;
});
