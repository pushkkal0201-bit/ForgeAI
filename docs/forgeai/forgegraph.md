# ForgeGraph — local code intelligence

ForgeGraph is an incremental JavaScript and TypeScript source indexer. It uses the TypeScript compiler dependency already present in the existing core package. It runs locally, does not execute indexed source code, and does not call an AI model or a remote indexing API.

## Implemented

- Extract top-level named functions, classes, interfaces, type aliases, enums, exported variables and named function expressions.
- Record 1-based source line/column locations.
- Extract static imports, re-exports, literal dynamic imports and CommonJS require imports.
- Resolve local relative imports to indexed files, including JavaScript-style specifiers referencing TypeScript files.
- Build a directed file import graph and identify direct/transitive reverse dependencies.
- Cache parsed symbols/imports using SHA-256 file hashes; reuse unchanged records on the next run.
- Return substring symbol search results and optional JSON output.

## Commands

Run from the root of ForgeAI after installing its dependencies:

~~~cmd
corepack pnpm install --frozen-lockfile
npm run forgegraph -- index .
npm run forgegraph -- stats .
npm run forgegraph -- search buildGraph .
npm run forgegraph -- impact packages/core/forgegraph/index.mjs .
npm run forgegraph -- search buildGraph . --json
npm run forgegraph:test
~~~

The directory argument may point to another local repository.

Commands: `index [directory]`, `stats [directory]`, `search <symbol-substring> [directory]`, `impact <repository-relative-file> [directory]`. Add `--json` to return machine-readable results.

Search and impact refresh the index before querying it. Use the returned file/line locations as navigation hints and inspect actual source before editing.

## Graph semantics

An edge `A -> B` means A has an indexed relative import referring to B. For impact analysis, querying B traverses reverse edges and lists files that may need review or testing. This does **not** prove that a change to B will cause an error in those files.

The index is stored in `.forgeai/graph.json`, which is gitignored, and contains file paths, content digests, declarations, import strings, dependency edges and statistics. It does not contain full source-file contents.

## Limitations and safety

- JavaScript/TypeScript only; no Python, C/C++, Java, or Rust adapters yet.
- No AST call graph, LSP-backed references, Git history or semantic/embedding retrieval yet.
- Bare imports (external packages) are not resolved and aliases in tsconfig are not interpreted.
- Expressions used in computed imports are not evaluated.
- Symbols are top-level only and partial extraction is possible in files with parse errors.
- Symlinks and standard dependency/build directories are ignored; arbitrary .gitignore rules are not yet interpreted.
- Files larger than 1 MiB or containing null bytes are skipped.
- A local file is read and hashed again on each run; caching saves AST re-parsing, not disk reads.
- Output is restricted to a regular `.forgeai` directory; symlinked output directories are refused.
- A limit of 50,000 source files is enforced.

The imported repository has a separate optional third-party `codegraph` skill based on CodeScope. ForgeGraph is a smaller first-party ForgeAI module, not a claim to replace CodeScope's richer capabilities.

## Internal entry points

- `packages/core/forgegraph/index.mjs`: parser, incremental graph build, search, impact
- `packages/core/forgegraph/cli.mjs`: CLI commands and JSON output
- `packages/core/forgegraph/index.test.mjs`: fixture-based Node tests

## Next development goals

Support tsconfig path aliases, nested symbols, call edges and additional language adapters; add accuracy benchmarks and a permission-scoped read-only tool for the coding agent.
