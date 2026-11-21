# ForgeAI Architecture

## Design principle

**Extend the existing agent runtime instead of rewriting it.** Preserve compatibility while adding original features at testable boundaries.

## Existing foundation

| Directory | Purpose |
| --- | --- |
| packages/core | Agent logic, tools, memory, permissions, model providers |
| packages/cli | Terminal UI, commands and interaction surfaces |
| packages/acp-bridge | Agent communication protocols |
| packages/web-shell | Browser-based interface |
| packages/sdk-typescript | TypeScript SDK |
| packages/sdk-python | Python SDK |
| packages/sdk-java | Java SDK |
| packages/browser-use | Browser automation integration |

These components are inherited code; they are not ForgeAI-original implementations.

## Proposed modules and contracts

**ForgeGraph (initial)** is a local TypeScript/JavaScript AST indexer available through `npm run forgegraph -- ...`. It extracts top-level declarations and relative imports, resolves file dependencies, caches unmodified records and supports reverse-impact queries. Call graphs, language-server cross-references, Python, embeddings and Git-history provenance remain future enhancements.

**ForgeImpact (initial)** takes tracked Git changes or an explicit file list, consumes ForgeGraph's relative-import edges, returns direct/transitive importers and related indexed tests, and flags missing coverage. Public API contracts and semantic call graphs are future enhancements.

**ForgeVerify (initial)** takes a trusted JSON manifest of explicit executable checks and requirement links; it executes commands without a shell and records real process results. It does not yet automate code edits, evaluate diff correctness or provide a sandbox. It reports passed, failed, not_run and not_verifiable distinctly.

**ForgeRouter (initial)** recommends models using deterministic filtering and scoring of caller-supplied task requirements, privacy policy, context, capabilities, estimated price/latency and quality evidence. It never invokes APIs or reads credentials. An opt-in launch bridge starts the existing CLI with the chosen model and preserves its existing permissions. Sensitive remote choices require explicit flags. Automatic per-turn routing remains planned.

**ForgeBench (initial)** analyzes recorded benchmark observations offline, requiring matched task IDs, pinned Git revisions and check evidence. Missing checks prevent comparisons. An opt-in Docker check runner can collect actual check exit codes on pinned Git worktrees, but it does not run autonomous issue-solving agents or independently authenticate external evidence.

**ForgeStudio** presents plans, repo-graph context, agent tool traces, diffs and verification evidence, reusing the existing session transport.

## Integration concept

~~~mermaid
flowchart LR
  U["Request"] --> P["Plan and permissions"]
  P --> R["ForgeGraph"]
  R --> I["ForgeImpact"]
  I --> A["Existing runtime"]
  A --> V["ForgeVerify"]
  V --> O["Evidence-linked review"]
~~~

ForgeGraph, ForgeImpact, ForgeVerify, ForgeRouter and ForgeBench have initial developer-invoked implementations. Deep semantic analysis, live routing, automatic planning/tool integration, sandboxed execution and real baseline evaluations remain **planned**.

## P0 compatibility decisions

1. Keep internal @qwen-code package names and QWEN_* environment variables until an import/config migration can be fully tested.
2. Add a forgeai launcher alias without removing qwen.
3. Update product-facing terminal branding and project metadata.
4. Do not rewrite authentication, provider or runtime APIs as part of branding.
5. Keep original copyright/attribution notices and verify downstream obligations.
6. Require deterministic build, typecheck and targeted tests before calling P0 validated.
