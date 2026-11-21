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

The current codebase uses a substantial existing open-source coding-agent foundation. Existing capabilities are usable as building blocks, while ForgeAI-specific intelligence modules are being designed and developed separately. **ForgeGraph, ForgeImpact, ForgeVerify, ForgeRouter and ForgeBench have initial command-line implementations.** An opt-in launch bridge and isolated check runner are available; fully adaptive per-turn routing, GraphRAG and autonomous agent benchmarking remain future work.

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
| **ForgeImpact** | Git changed-file detection, reverse import dependencies and related indexed tests | Initial implementation |
| **ForgeVerify** | Explicit check manifests, real process results and requirement evidence | Initial implementation |
| **ForgeRouter** | Policy-based offline model recommendation using declared privacy, cost, latency and quality metadata | Initial implementation |
| **ForgeBench** | Offline paired-task analysis of user-supplied check evidence, cost and duration | Initial implementation |
| **ForgeStudio** | Engineering dashboard for agent traces and reviewable results | Planned |

### Target workflow

~~~mermaid
flowchart TD
    A["Developer request"] --> B["Plan and scope"]
    B --> C["ForgeGraph: repository index (initial)"]
    C --> D["ForgeImpact: static dependency scope (initial)"]
    D --> E["Existing coding-agent runtime"]
    E --> F["ForgeVerify: user-approved checks (initial)"]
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
npm run forgeimpact:test
npm run forgeverify:test
npm run forgerouter:test
npm run forgebench:test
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

## ForgeImpact and ForgeVerify

**ForgeImpact** inspects tracked Git changes against the local ForgeGraph import index, reports potential dependents and suggests related indexed tests. It does not prove behavioral impact and will flag unindexed files.

~~~cmd
npm run forgeimpact -- --base HEAD
npm run forgeimpact -- --files packages/core/forgegraph/index.mjs --json
~~~

**ForgeVerify** runs only checks explicitly listed in a trusted JSON manifest without a shell, records actual exit codes and bounded logs, then maps results to requirements. Its local report is saved under `.forgeai/verification-latest.json` by default.

~~~cmd
npm run forgeverify -- docs/forgeai/checks.example.json
npm run forgeverify -- docs/forgeai/checks.example.json --json --no-save
~~~

**Security:** Manifests execute commands under your account, not inside a sandbox; inspect the manifest before running it. Reports may contain sensitive logs and must be reviewed before sharing.

See [ForgeImpact & ForgeVerify](docs/forgeai/verification.md) for the evidence schema, limits and commands.

## ForgeRouter and ForgeBench

**ForgeRouter** provides deterministic, privacy-aware **recommendations**, without invoking a model or moving code off-device. It considers local/remote deployment, required capabilities, context capacity, caller-supplied pricing and task evaluation evidence. For sensitive tasks, remote models are excluded by default; opting into remote consideration still requires separate approval before any real use.

~~~cmd
npm run forgerouter -- docs/forgeai/router.example.json
npm run forgerouter -- docs/forgeai/router.example.json --json
~~~

**ForgeBench** analyzes already recorded acceptance/regression check exit codes, costs and durations for matched baseline/candidate tasks. It does not run agents, execute code, authenticate evidence or claim real-world performance from demo data.

~~~cmd
npm run forgebench -- docs/forgeai/bench.example.json
npm run forgebench -- docs/forgeai/bench.example.json --json --require-complete
~~~

The example data is **synthetic** and must not be reported as actual model quality or savings.

### Explicit-consent model launch and benchmark checks

ForgeRouter can now **launch the existing coding runtime** with a selected configured model. Launches default to preview-only, require `--execute`, and require separate approval flags for remote providers. Interactive launches retain the existing tool-approval UI; prompt-file launches are plan-only.

~~~cmd
npm run forgerouter:launch -- --config docs/forgeai/router.example.json
npm run forgerouter:launch -- --config my-models.json --cwd D:\Projects\MyApp --execute
~~~

The example model names are synthetic and will not work with a provider until you substitute real configured model IDs. For a remote model, add `--allow-remote`; for sensitive remote tasks, the policy must permit remote use and `--allow-sensitive-remote` must also be supplied. The launcher never bypasses provider authentication or existing permission gates.

ForgeBench can now execute **real checks on already-existing pinned Git revisions** in temporary Git worktrees using a locally available, digest-pinned Docker image. Containers have networking disabled and restricted privileges, but Docker is not an absolute security boundary. The sample runner manifest is for preview only.

~~~cmd
npm run forgebench:run -- docs/forgeai/bench-run.example.json
npm run forgebench:run -- my-run-plan.json --execute
~~~

**This does not generate code patches or autonomously run agents.** See [P3 evaluation guidance](docs/forgeai/model-evaluation.md) for required local image setup, evidence limitations, and safety. Read the [P3 engineering guide](docs/forgeai/model-evaluation.md) for safeguards and limitations.

## Project structure

~~~text
packages/core/                 Agent runtime and tools (inherited foundation)
packages/cli/                  Terminal UI, ForgeAI banner and CLI alias
packages/web-shell/            Browser interface
packages/sdk-*/                Programmatic SDKs
docs/forgeai/                  ForgeAI architecture, development, roadmap
packages/core/forgegraph/       ForgeGraph source, CLI and unit tests
packages/core/forgeimpact/      Static changed-file impact analysis
packages/core/forgeverify/      Manifest-driven evidence and requirements
packages/core/forgerouter/      Offline provider routing recommendations
packages/core/forgebench/       Evidence-based paired benchmark evaluation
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
