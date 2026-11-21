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

**ForgeImpact** consumes a proposed diff and the graph to identify impacted APIs, importers, and tests. It must distinguish verified references from inferred relationships.

**ForgeVerify** consumes requirements, a code diff, and an execution environment. It records test commands, exit codes, logs, timestamps and results as passed, failed, not run, or unable to verify.

**ForgeRouter** selects models using policy, evaluated task performance, privacy constraints and measured cost. It must require explicit approval before sending private code to external providers.

**ForgeBench** runs fixed repository issues in isolated worktrees and measures test success, regression rate, latency, and cost relative to the unmodified foundation.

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

The initial ForgeGraph index and CLI are implemented. Richer ForgeGraph features, ForgeImpact and ForgeVerify remain **planned**.

## P0 compatibility decisions

1. Keep internal @qwen-code package names and QWEN_* environment variables until an import/config migration can be fully tested.
2. Add a forgeai launcher alias without removing qwen.
3. Update product-facing terminal branding and project metadata.
4. Do not rewrite authentication, provider or runtime APIs as part of branding.
5. Keep original copyright/attribution notices and verify downstream obligations.
6. Require deterministic build, typecheck and targeted tests before calling P0 validated.
