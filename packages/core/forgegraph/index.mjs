/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * ForgeGraph: local, incremental JavaScript/TypeScript source graph.
 * No model calls, network requests, or execution of indexed source files.
 */
import ts from 'typescript';
import { createHash, randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';

export const SCHEMA_VERSION = 1;
const EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mts', '.cts', '.mjs', '.cjs']);
const IGNORE_DIRS = new Set([
  '.git', '.forgeai', 'node_modules', 'dist', 'build', 'coverage',
  '.next', '.turbo', '.cache', '.venv', 'venv', '__pycache__',
  'vendor', 'target', 'out', '.worktrees',
]);
const MAX_FILE_SIZE = 1024 * 1024; // 1 MiB of source text per file
const MAX_FILES = 50000;

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function sha256(content) {
  return createHash('sha256').update(content).digest('hex');
}

function fileKind(filename) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.tsx') return ts.ScriptKind.TSX;
  if (ext === '.jsx') return ts.ScriptKind.JSX;
  if (ext === '.js' || ext === '.mjs' || ext === '.cjs') return ts.ScriptKind.JS;
  return ts.ScriptKind.TS;
}

export async function discoverFiles(root) {
  const found = [];
  async function visit(directory) {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue; // Never follow directories or files outside the root.
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        if (!IGNORE_DIRS.has(entry.name)) await visit(fullPath);
      } else if (entry.isFile() && EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
        const stat = await fs.stat(fullPath);
        if (stat.size <= MAX_FILE_SIZE) found.push(toPosix(path.relative(root, fullPath)));
        if (found.length > MAX_FILES) throw new Error('ForgeGraph file limit exceeded (' + MAX_FILES + ').');
      }
    }
  }
  await visit(root);
  return found.sort();
}

export function parseSource(relativePath, source) {
  const file = ts.createSourceFile(relativePath, source, ts.ScriptTarget.Latest, true, fileKind(relativePath));
  const symbols = [];
  const imports = [];
  const seenImports = new Set();

  function loc(node) {
    const p = file.getLineAndCharacterOfPosition(node.getStart(file));
    return { line: p.line + 1, column: p.character + 1 };
  }
  function addImport(specifier, node) {
    if (!specifier || seenImports.has(specifier)) return;
    seenImports.add(specifier);
    imports.push({ specifier, ...loc(node) });
  }
  function addSymbol(node, name, kind) {
    if (!name) return;
    symbols.push({ name, kind, ...loc(node) });
  }
  for (const statement of file.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name) {
      addSymbol(statement, statement.name.text, 'function');
    } else if (ts.isClassDeclaration(statement) && statement.name) {
      addSymbol(statement, statement.name.text, 'class');
    } else if (ts.isInterfaceDeclaration(statement)) {
      addSymbol(statement, statement.name.text, 'interface');
    } else if (ts.isTypeAliasDeclaration(statement)) {
      addSymbol(statement, statement.name.text, 'type');
    } else if (ts.isEnumDeclaration(statement)) {
      addSymbol(statement, statement.name.text, 'enum');
    } else if (ts.isVariableStatement(statement)) {
      const exported = statement.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      for (const declaration of statement.declarationList.declarations) {
        if (!ts.isIdentifier(declaration.name)) continue;
        const init = declaration.initializer;
        if (init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init))) {
          addSymbol(declaration, declaration.name.text, 'function');
        } else if (exported) {
          addSymbol(declaration, declaration.name.text, 'variable');
        }
      }
    }
    if ((ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement)) &&
        statement.moduleSpecifier && ts.isStringLiteralLike(statement.moduleSpecifier)) {
      addImport(statement.moduleSpecifier.text, statement.moduleSpecifier);
    }
    if (ts.isImportEqualsDeclaration(statement) &&
        ts.isExternalModuleReference(statement.moduleReference) &&
        statement.moduleReference.expression &&
        ts.isStringLiteralLike(statement.moduleReference.expression)) {
      addImport(statement.moduleReference.expression.text, statement.moduleReference.expression);
    }
  }
  function visit(node) {
    if (ts.isCallExpression(node) && node.arguments.length > 0) {
      const arg = node.arguments[0];
      const isRequire = ts.isIdentifier(node.expression) && node.expression.text === 'require';
      const isDynamicImport = node.expression.kind === ts.SyntaxKind.ImportKeyword;
      if ((isRequire || isDynamicImport) && ts.isStringLiteralLike(arg)) {
        addImport(arg.text, arg);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return { symbols, imports };
}

export function resolveLocalImport(from, specifier, knownFiles) {
  if (!specifier.startsWith('./') && !specifier.startsWith('../')) return null;
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(from), specifier));
  if (base === '..' || base.startsWith('../') || base.startsWith('/')) return null;
  const withoutJs = base.replace(/\.(?:js|jsx|mjs|cjs)$/, '');
  const candidates = [
    base, withoutJs,
    ...Array.from(EXTENSIONS, (ext) => withoutJs + ext),
    ...Array.from(EXTENSIONS, (ext) => base + '/index' + ext),
    ...Array.from(EXTENSIONS, (ext) => withoutJs + '/index' + ext),
  ];
  for (const candidate of candidates) if (knownFiles.has(candidate)) return candidate;
  return null;
}

function graphPath(root) {
  return path.join(root, '.forgeai', 'graph.json');
}

async function loadCache(root) {
  try {
    const location = graphPath(root);
    const stat = await fs.lstat(location);
    if (!stat.isFile() || stat.size > 50 * 1024 * 1024) return null;
    const cache = JSON.parse(await fs.readFile(location, 'utf8'));
    if (cache.schemaVersion !== SCHEMA_VERSION || cache.root !== root || !Array.isArray(cache.files)) {
      return null;
    }
    return cache;
  } catch {
    return null;
  }
}

async function persistGraph(root, graph) {
  const folder = path.join(root, '.forgeai');
  try {
    const st = await fs.lstat(folder);
    if (!st.isDirectory() || st.isSymbolicLink()) throw new Error('.forgeai must be a regular directory.');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await fs.mkdir(folder);
  }
  const destination = graphPath(root);
  try {
    const st = await fs.lstat(destination);
    if (!st.isFile() || st.isSymbolicLink()) throw new Error('Refusing to overwrite non-regular .forgeai/graph.json');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const temp = path.join(folder, 'graph-' + randomUUID() + '.tmp');
  try {
    await fs.writeFile(temp, JSON.stringify(graph, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    await fs.rename(temp, destination);
  } finally {
    await fs.rm(temp, { force: true }).catch(() => {});
  }
}

export async function buildGraph(folder = '.', options = {}) {
  const root = await fs.realpath(path.resolve(folder));
  const paths = await discoverFiles(root);
  const cache = options.persist === false ? null : await loadCache(root);
  const previous = new Map((cache?.files || []).map((entry) => [entry.path, entry]));
  const entries = [];
  let reused = 0;
  let skipped = 0;

  for (const relativePath of paths) {
    const absolutePath = path.join(root, relativePath);
    const buffer = await fs.readFile(absolutePath);
    if (buffer.includes(0)) { skipped++; continue; }
    const hash = sha256(buffer);
    const old = previous.get(relativePath);
    if (old && old.sha256 === hash && Array.isArray(old.symbols) && Array.isArray(old.imports)) {
      entries.push(old);
      reused++;
      continue;
    }
    const result = parseSource(relativePath, buffer.toString('utf8'));
    entries.push({ path: relativePath, sha256: hash, symbols: result.symbols, imports: result.imports });
  }
  const knownFiles = new Set(entries.map((item) => item.path));
  const edges = [];
  const unresolved = [];
  for (const file of entries) {
    for (const reference of file.imports) {
      if (!reference.specifier.startsWith('.')) continue;
      const target = resolveLocalImport(file.path, reference.specifier, knownFiles);
      if (target) edges.push({ from: file.path, to: target, specifier: reference.specifier });
      else unresolved.push({ from: file.path, specifier: reference.specifier, line: reference.line });
    }
  }
  const graph = {
    schemaVersion: SCHEMA_VERSION,
    root,
    indexedAt: new Date().toISOString(),
    files: entries,
    edges,
    unresolved,
    stats: {
      files: entries.length,
      symbols: entries.reduce((n, f) => n + f.symbols.length, 0),
      edges: edges.length,
      unresolved: unresolved.length,
      reused,
      parsed: entries.length - reused,
      skipped,
    },
  };
  if (options.persist !== false) await persistGraph(root, graph);
  return graph;
}

export function searchSymbols(graph, phrase, limit = 20) {
  const term = phrase.trim().toLowerCase();
  if (!term) throw new Error('Search requires a non-empty query.');
  const matches = [];
  for (const file of graph.files) {
    for (const symbol of file.symbols) {
      const candidate = symbol.name.toLowerCase();
      const score = candidate === term ? 100 : candidate.startsWith(term) ? 75 : candidate.includes(term) ? 50 : 0;
      if (score) matches.push({ ...symbol, file: file.path, score });
    }
  }
  matches.sort((a, b) => b.score - a.score || a.file.localeCompare(b.file) || a.line - b.line);
  return matches.slice(0, Math.max(0, Math.min(1000, limit)));
}

export function findImpact(graph, targetFile) {
  const target = path.posix.normalize(targetFile.replace(/\\/g, '/').replace(/^\.\//, ''));
  if (target.startsWith('../') || target === '..' || target.startsWith('/')) throw new Error('Target must be inside the repository.');
  if (!graph.files.some((f) => f.path === target)) throw new Error('File is not in the index: ' + target);
  const reverse = new Map();
  for (const edge of graph.edges) {
    if (!reverse.has(edge.to)) reverse.set(edge.to, new Set());
    reverse.get(edge.to).add(edge.from);
  }
  const result = [];
  const seen = new Set([target]);
  const queue = [{ path: target, depth: 0 }];
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i];
    for (const dependent of reverse.get(current.path) || []) {
      if (seen.has(dependent)) continue;
      seen.add(dependent);
      const found = { path: dependent, depth: current.depth + 1 };
      queue.push(found);
      result.push(found);
    }
  }
  return result.sort((a, b) => a.depth - b.depth || a.path.localeCompare(b.path));
}
