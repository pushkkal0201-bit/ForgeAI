<div align="center">

# ForgeAI

**Understand the code. Engineer the change. Verify the result.**

An AI coding assistant designed to evolve into a repository-aware, verification-first autonomous software engineering platform.

[![ForgeAI Foundation](https://github.com/pushkkal0201-bit/ForgeAI/actions/workflows/forgeai-foundation.yml/badge.svg)](https://github.com/pushkkal0201-bit/ForgeAI/actions/workflows/forgeai-foundation.yml)
[![Apache License 2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-339933.svg)](package.json)

**[Architecture](docs/forgeai/architecture.md) · [Roadmap](docs/forgeai/roadmap.md) · [Development](docs/forgeai/development.md)**

</div>

## What is ForgeAI?

ForgeAI is an independently maintained AI coding-assistant project focused on **deep repository context, reviewable changes, automated validation, and developer control**.

The current codebase uses a substantial existing open-source coding-agent foundation. Existing capabilities are usable as building blocks, while ForgeAI-specific intelligence modules are being designed and developed separately. **ForgeGraph now has an initial local CLI implementation.** Other ForgeAI-specific intelligence modules remain planned.

## Built-in foundation capabilities

| Area | Existing functionality |
| --- | --- |
| Code operations | File search/editing, terminal commands, coding workflows |
| Agents | Subagents, ongoing goals, agent coordination, multi-model arena |
| Quality | Code review, pull-request autofix, test and build tools |
| Context | Project memory, skills, hooks, MCP and optional LSP |
| Model support | OpenAI-compatible APIs, Qwen, Gemini, Anthropic and local-model backends |
| Interfaces | Terminal, editor integrations, SDKs, web and desktop components |
| Controls | Plan mode, permissions, sandbox execution, isolated Git worktrees |

Some foundation features are experimental, require configuration, or depend on external services. Presence in the source repository is not proof that a particular integration works in a local installation.

## ForgeAI engineering layers

| Component | Role | Status |
| --- | --- | --- |
| **ForgeGraph** | TypeScript/JavaScript symbol and relative-import index with impact queries | Initial implementation |
| **ForgeImpact** | Predict affected files, APIs and tests before changing code | Planned |
| **ForgeVerify** | Evidence-backed tests, verification reports and regression checks | Planned |
| **ForgeRouter** | Policy-aware model selection and cost optimization | Planned |
| **ForgeBench** | Reproducible engineering task evaluations and comparisons | Planned |
| **ForgeStudio** | Engineering dashboard for agent traces and reviewable results | Planned |

### Target workflow

~~~mermaid
flowchart TD
    A["Developer request"] --> B["Plan and scope"]
    B --> C["ForgeGraph: repository index (initial)"]
    C --> D["ForgeImpact: change scope (planned)"]
    D --> E["Existing coding-agent runtime"]
    E --> F["ForgeVerify: actual tests and evidence (planned)"]
    F --> G["Reviewed patch for developer approval"]
~~~

The architecture is intentionally **verification-first**: an agent's claim that a patch works must be backed by actual check output, not merely its own assessment.

## Run locally

Prerequisites: **Node.js 22+**, Git, and Corepack (with the pnpm version pinned in package.json).

~~~cmd
git clone https://github.com/pushkkal0201-bit/ForgeAI.git
cd ForgeAI

corepack enable
corepack pnpm install --frozen-lockfile

npm run forgeai:check
npm run forgegraph:test
npm run build
npm run typecheck
npm run forgeai
~~~

Develop directly from TypeScript sources:

~~~cmd
npm run forgeai:dev
~~~

The original qwen CLI binary and internal @qwen-code/* workspace identifiers remain for compatibility. The ForgeAI CLI package also exposes a forgeai binary alias after installation or linking.

To run the inherited test suite after a successful build:

~~~cmd
npm test
~~~

**Validation status:** Committed foundation tests and CI are provided; check the [Actions tab](https://github.com/pushkkal0201-bit/ForgeAI/actions/workflows/forgeai-foundation.yml) for actual execution results before treating build/test success as confirmed.

## ForgeGraph — Local Repository Intelligence

ForgeGraph is a working first-party **JavaScript/TypeScript AST indexer** using the TypeScript compiler. It extracts top-level symbols, builds a relative-import graph, identifies transitive reverse dependencies, and caches unchanged file records by SHA-256. It does **not** yet provide vector search, GraphRAG, Python indexing, call graphs or LSP analysis.

~~~cmd
npm run forgegraph -- index .
npm run forgegraph -- search buildGraph .
npm run forgegraph -- impact packages/core/forgegraph/index.mjs .
npm run forgegraph -- stats . --json
~~~

The local cache lives in the gitignored `.forgeai/graph.json`. See the [ForgeGraph guide](docs/forgeai/forgegraph.md).

## Project structure

~~~text
packages/core/                 Agent runtime and tools (inherited foundation)
packages/cli/                  Terminal UI, ForgeAI banner and CLI alias
packages/web-shell/            Browser interface
packages/sdk-*/                Programmatic SDKs
docs/forgeai/                  ForgeAI architecture, development, roadmap
packages/core/forgegraph/       ForgeGraph source, CLI and unit tests
scripts/forgeai-identity.test.mjs     Repository integrity tests
.github/workflows/forgeai-foundation.yml   Foundation CI workflow
~~~

## Security and development practices

- Review generated patches and shell commands; use sandboxing and explicit permission gates.
- Never commit credentials or other secrets, and resolve secret-scanning alerts.
- Keep tests and logs distinct from agent-generated assertions.
- Audit inherited CI/release workflows before enabling automation that depends on upstream infrastructure.

## Attribution and license

ForgeAI is an independent derivative of [Qwen Code](https://github.com/QwenLM/qwen-code), which includes contributions from Qwen Code and earlier open-source projects. Original authorship and required notices are preserved. See [ATTRIBUTION.md](ATTRIBUTION.md) and the [Apache-2.0 license](LICENSE).

**Maintainer:** [pushkkal0201-bit](https://github.com/pushkkal0201-bit)
