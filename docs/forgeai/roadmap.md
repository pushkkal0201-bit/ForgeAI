# ForgeAI Delivery Roadmap

## P0: Independent identity and foundation

- [x] Create the independent ForgeAI GitHub repository
- [x] Add ForgeAI terminal wordmark, visible title and CLI alias
- [x] Align root and CLI repository metadata
- [x] Add architecture, development, roadmap and attribution documents
- [x] Add identity checks and a GitHub Actions foundation workflow
- [ ] Confirm green build, typecheck and targeted tests on the new repository
- [ ] Confirm the inherited full unit/integration suite
- [ ] Audit inherited CI, release workflows, and secrets

## P1: ForgeGraph

- [x] Implement local TS/JS symbol and import indexing
- [x] Add content-hash-based reuse and reverse dependency queries
- [x] Add JSON and terminal CLI, agent skill, and unit test suite
- [ ] Confirm a green ForgeGraph CI run
- [ ] Add nested symbols, call graphs and tsconfig alias resolution
- [ ] Add Python and additional language adapters
- [ ] Implement hybrid semantic retrieval and reranking
- [ ] Benchmark accuracy against code-search baselines

The implemented scope is narrower than the planned GraphRAG architecture. See the [ForgeGraph guide](forgegraph.md).

**Acceptance criteria:** Ground every retrieved symbol to an actual file/line and evaluate precision/recall against standard code search on a fixed set of repository tasks.

## P2: ForgeImpact and ForgeVerify

- [x] Implement tracked changed-file detection and explicit change lists
- [x] Derive transitive import dependents and relevant indexed tests
- [x] Add explicit verification manifests with no-shell execution
- [x] Record bounded stdout/stderr, exit codes, durations, and requirement statuses
- [x] Add P2 unit tests, CLI scripts, docs and CI steps
- [ ] Confirm green P2 checks in GitHub Actions
- [ ] Integrate impact and verify steps into permission-scoped agent planning
- [ ] Add diff-hunk/symbol-aware change analysis and test selection beyond imports
- [ ] Add sandboxed execution, signed artifacts, and automated safe rollback

The current P2 modules are **developer-invoked tools**, not yet a fully autonomous patch-verification system. See [verification guide](verification.md).

**Acceptance criteria:** Distinguish actual check results from AI opinions, trace affected code and identify regressions on reproducible tests.

## P3: ForgeRouter and ForgeBench

Policy-constrained model routing with reproducible benchmark tasks.

**Acceptance criteria:** Compare cost, task completion, regressions and latency against the unchanged coding-agent foundation under matched budgets.

## P4: ForgeStudio and distribution

Workspace dashboard for planning, graph navigation, tool traces and verification evidence, plus packaging, security and compatibility tests.

**Delivery rule:** A documented proposal is not a shipped feature. No unrun tests should be marked passed.
