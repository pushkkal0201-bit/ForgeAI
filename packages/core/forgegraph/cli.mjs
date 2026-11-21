#!/usr/bin/env node
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * ForgeGraph CLI: deterministic local repository indexing and queries.
 */
import { buildGraph, findImpact, searchSymbols } from './index.mjs';

const argv = process.argv.slice(2);
const json = argv.includes('--json');
const args = argv.filter((arg) => arg !== '--json');
const command = args[0] || 'help';

function help() {
  console.log('ForgeGraph — local JavaScript/TypeScript repository intelligence');
  console.log('  npm run forgegraph -- index [directory] [--json]');
  console.log('  npm run forgegraph -- search <symbol> [directory] [--json]');
  console.log('  npm run forgegraph -- impact <relative-file> [directory] [--json]');
  console.log('  npm run forgegraph -- stats [directory] [--json]');
  console.log('This scans supported source files without executing source code.');
}

async function main() {
  if (command === 'help' || command === '--help') return help();
  if (!['index', 'search', 'impact', 'stats'].includes(command)) {
    throw new Error('Unknown ForgeGraph command: ' + command);
  }
  if (['search', 'impact'].includes(command) && !args[1]) {
    throw new Error(command + ' requires a query or repository-relative file path.');
  }
  const directory = ['search', 'impact'].includes(command) ? args[2] || '.' : args[1] || '.';
  const graph = await buildGraph(directory);
  let data;
  if (command === 'index' || command === 'stats') {
    data = graph.stats;
  } else if (command === 'search') {
    data = searchSymbols(graph, args[1]);
  } else {
    data = { target: args[1], affected: findImpact(graph, args[1]) };
  }
  if (json) return console.log(JSON.stringify(data, null, 2));
  if (command === 'index' || command === 'stats') {
    console.log('ForgeGraph indexed ' + graph.stats.files + ' files and ' + graph.stats.symbols + ' symbols.');
    console.log('Local dependency edges: ' + graph.stats.edges + '; unresolved relative imports: ' + graph.stats.unresolved);
    console.log('Reused: ' + graph.stats.reused + '; parsed: ' + graph.stats.parsed + '; skipped: ' + graph.stats.skipped);
    return;
  }
  if (command === 'search') {
    if (!data.length) return console.log('No matching symbols in indexed JavaScript/TypeScript files.');
    for (const entry of data) console.log(entry.file + ':' + entry.line + ':' + entry.column + '  ' + entry.kind + ' ' + entry.name);
    return;
  }
  console.log('Files depending on ' + args[1] + ' (' + data.affected.length + '):');
  for (const dependent of data.affected) console.log('  ' + dependent.path + ' (depth ' + dependent.depth + ')');
}
main().catch((error) => {
  console.error('ForgeGraph error: ' + error.message);
  process.exitCode = 1;
});
