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

Incremental AST/symbol/dependency graph and hybrid code retrieval.

**Acceptance criteria:** Ground every retrieved symbol to an actual file/line and evaluate precision/recall against standard code search on a fixed set of repository tasks.

## P2: ForgeImpact and ForgeVerify

Diff impact analysis and evidence-backed validation with requirements-to-check links.

**Acceptance criteria:** Distinguish actual check results from AI opinions, trace affected code and identify regressions on reproducible tests.

## P3: ForgeRouter and ForgeBench

Policy-constrained model routing with reproducible benchmark tasks.

**Acceptance criteria:** Compare cost, task completion, regressions and latency against the unchanged coding-agent foundation under matched budgets.

## P4: ForgeStudio and distribution

Workspace dashboard for planning, graph navigation, tool traces and verification evidence, plus packaging, security and compatibility tests.

**Delivery rule:** A documented proposal is not a shipped feature. No unrun tests should be marked passed.
