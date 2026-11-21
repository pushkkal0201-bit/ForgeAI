#!/usr/bin/env node
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { saveReport, verifyManifest } from './index.mjs';

function usage() {
  console.log('ForgeVerify — run explicit checks and record evidence.');
  console.log('  npm run forgeverify -- docs/forgeai/checks.example.json [--root .] [--json] [--no-save]');
  console.log('Run only trusted manifests; checks are executed with your user permissions.');
}

function parseArgs(args) {
  const opts = { root: '.', json: false, save: true, manifest: null };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--json') opts.json = true;
    else if (args[i] === '--no-save') opts.save = false;
    else if (args[i] === '--root') {
      if (!args[i + 1]) throw new Error('--root requires a directory.');
      opts.root = args[++i];
    } else if (args[i] === '--help' || args[i] === '-h') opts.help = true;
    else if (args[i].startsWith('--') || opts.manifest) {
      throw new Error('Unexpected argument: ' + args[i]);
    } else opts.manifest = args[i];
  }
  if (!opts.help && !opts.manifest) throw new Error('Provide a manifest JSON path.');
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) return usage();
  const root = await fs.realpath(path.resolve(opts.root));
  const manifestFile = path.resolve(root, opts.manifest);
  const manifest = JSON.parse(await fs.readFile(manifestFile, 'utf8'));
  const report = await verifyManifest(manifest, root);
  const file = opts.save ? await saveReport(report, root) : null;
  if (opts.json) {
    console.log(JSON.stringify({ ...report, reportFile: file }, null, 2));
  } else {
    console.log('ForgeVerify: ' + report.status);
    for (const item of report.checks) {
      console.log('  [' + item.status + '] ' + item.id +
        (item.exitCode === null ? '' : ' (exit ' + item.exitCode + ')'));
    }
    for (const item of report.requirements) {
      console.log('  Requirement ' + item.id + ': ' + item.status);
    }
    if (file) console.log('Local evidence: ' + file);
    console.log(report.warning);
  }
  if (report.status !== 'passed') process.exitCode = 1;
}
main().catch((error) => {
  console.error('ForgeVerify error: ' + error.message);
  process.exitCode = 1;
});
