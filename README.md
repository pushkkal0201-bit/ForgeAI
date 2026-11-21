<div align="center">

<img src="assets/forgeai-mark.svg" alt="ForgeAI mark" width="80" />

# ForgeAI

### Understand the code. Engineer the change. Verify the result.

**Repository-aware AI coding, dependency intelligence, and evidence-driven software engineering.**

<p>
  <a href="https://github.com/pushkkal0201-bit/ForgeAI/actions/workflows/forgeai-foundation.yml"><img alt="CI validation" src="https://img.shields.io/github/actions/workflow/status/pushkkal0201-bit/ForgeAI/forgeai-foundation.yml?branch=main&amp;label=CI%20Validation&amp;style=for-the-badge&amp;logo=githubactions&amp;logoColor=white" /></a>
  <a href="LICENSE"><img alt="Apache license" src="https://img.shields.io/badge/License-Apache-39bacf?style=for-the-badge" /></a>
  <a href="https://github.com/pushkkal0201-bit/ForgeAI"><img alt="TypeScript" src="https://img.shields.io/badge/Core-TypeScript-3178C6?style=for-the-badge&amp;logo=typescript&amp;logoColor=white" /></a>
</p>

**[Overview](#overview) · [Capabilities](#capabilities) · [Architecture](#architecture) · [Engineering Toolkit](#engineering-toolkit) · [Quick Start](#getting-started) · [Technology Stack](#technology-stack)**

<img src="assets/forgeai-banner.svg" width="100%" alt="ForgeAI engineering intelligence: repository context, change impact and verification evidence" />

</div>

---

## Overview

**ForgeAI is a developer-first AI coding environment built around a practical principle: changes should be understood, controlled, and verifiable.**

The platform combines an interactive coding agent with local tools for repository indexing, dependency analysis, check execution, model selection, and reproducible comparisons. Instead of stopping at generated code, ForgeAI gives developers concrete artifacts to inspect: **file and line references, import relationships, affected-file reports, process exit codes, requirement-level evidence, and matched task results.**

ForgeAI helps answer five engineering questions:

| Question | ForgeAI capability | What developers receive |
| :-- | :-- | :-- |
| **Where does this behavior live?** | ForgeGraph | Searchable declarations and source locations |
| **What else depends on this module?** | ForgeImpact | Import-dependent files and related indexed tests |
| **Did the change pass its checks?** | ForgeVerify | Requirements linked to actual test results and logs |
| **Which model is suitable for this task?** | ForgeRouter | Explicitly scored and policy-filtered recommendations |
| **Which implementation performs better on matched checks?** | ForgeBench | Comparable test outcomes, evidence coverage and timing |

The interactive assistant can also explore projects, edit files, use terminal tools, inspect changes, and work with configurable model providers under the runtime's approval settings.

### What makes ForgeAI useful?

- **Codebase-oriented:** work with relationships between files instead of relying only on isolated snippets.
- **Verification-oriented:** distinguish a generated answer from a successfully executed test.
- **Local-first where possible:** source graph and impact analysis run without sending repository contents to a model service.
- **Developer-controlled:** permission-aware tooling, explicit launch flags, and readable JSON outputs.
- **Measurable:** evaluation reports preserve failed and incomplete tasks instead of silently ignoring them.
- **Composable:** engineering commands can be run independently or used alongside the coding assistant.

---

## Capabilities

<table>
<tr><td width="50%" valign="top"><h3>🧠 AI Coding Assistant</h3><p>Inspect, explain, edit and refactor code with repository tools, shell operations, sessions, configurable providers and interactive approval controls.</p></td><td width="50%" valign="top"><h3>🕸️ Source Intelligence</h3><p>Parse supported JavaScript and TypeScript source into searchable declarations and local import dependencies with file and line references.</p></td></tr>
<tr><td valign="top"><h3>🔎 Change Impact</h3><p>Trace direct and transitive import consumers of changed files, identify relevant indexed tests, and highlight unresolved references.</p></td><td valign="top"><h3>✅ Evidence-backed Checks</h3><p>Execute trusted validation manifests, record command outcomes and bounded logs, and map results to requirements.</p></td></tr>
<tr><td valign="top"><h3>🎛️ Model Selection</h3><p>Evaluate declared models against data sensitivity, required capabilities, context length, estimated cost and latency, and supplied quality evidence.</p></td><td valign="top"><h3>📊 Engineering Benchmarks</h3><p>Compare paired baseline/candidate outcomes or run identical checks on pinned Git revisions in temporary Docker-backed worktrees.</p></td></tr>
</table>

### AI development environment

The project includes a terminal-first agent experience with tools for repository inspection, file changes and command execution. Its architecture also accommodates specialized agents, session memory, reusable skills, MCP integrations, optional language-server features, editor integrations, browser-oriented interfaces and SDK clients.

Some integrations require external credentials or specific configuration; they are not assumed to be enabled on every machine.

---

## Architecture

ForgeAI combines an interactive **agent runtime** with a set of **explicit engineering utilities**. The utilities are independently executable and can be invoked as needed; they are not automatically inserted into every agent turn.

### System architecture

~~~mermaid
flowchart TB
    DEV["Developer / IDE / automation"]:::user
    UI["ForgeAI terminal · SDKs · web interfaces"]:::ui
    AGENT["Coding agent runtime"]:::agent
    TOOL["Repository tools · shell · Git · sessions"]:::ui
    MODEL["Configured local or remote models"]:::model

    subgraph ENGINEERING["Repository engineering toolkit"]
        FG["ForgeGraph<br/>source index"]:::graph
        FI["ForgeImpact<br/>dependency analysis"]:::graph
        FV["ForgeVerify<br/>check evidence"]:::verify
        FR["ForgeRouter<br/>policy selection"]:::model
        FB["ForgeBench<br/>paired evaluation"]:::verify
    end

    DEV --> UI --> AGENT
    AGENT --> TOOL
    AGENT --> MODEL
    FG --> FI
    FR -. "explicitly approved launch" .-> AGENT
    TOOL -. "trusted validation commands" .-> FV
    FB -. "pinned revisions and check results" .-> TOOL
    UI -. "developer-invoked commands" .-> ENGINEERING

    classDef user fill:#123452,color:#ffffff,stroke:#58dbf5,stroke-width:2px
    classDef ui fill:#163457,color:#f4fbff,stroke:#4c8db8
    classDef agent fill:#0e4650,color:#f6ffff,stroke:#58dac4,stroke-width:2px
    classDef graph fill:#15385d,color:#ffffff,stroke:#60d9fb
    classDef verify fill:#19483b,color:#ffffff,stroke:#8ce6b7
    classDef model fill:#363056,color:#ffffff,stroke:#afa3fa
    style ENGINEERING fill:#0d1c30,color:#e9f6ff,stroke:#3d638d
~~~

### Source-indexing architecture

ForgeGraph transforms source text into a lightweight local graph. **File hashing allows previously parsed records to be reused**, while dependency edges support both symbol lookup and downstream impact analysis.

~~~mermaid
flowchart LR
    SRC["JavaScript / TypeScript files"]:::input --> DISC["Discover & hash files"]:::process
    DISC --> AST["TypeScript AST parser"]:::process
    DISC <-->|"unchanged records"| CACHE[("Local graph cache")]:::cache
    AST --> SYMBOL["Declaration index"]:::data
    AST --> IMPORT["Relative imports / exports"]:::data
    IMPORT --> EDGE["File dependency edges"]:::data
    SYMBOL --> SEARCH["Symbol search"]:::output
    EDGE --> SEARCH
    EDGE --> IMPACT["Reverse dependency traversal"]:::output

    classDef input fill:#173957,color:#fff,stroke:#67d9f8
    classDef process fill:#17496a,color:#fff,stroke:#6ecde8
    classDef cache fill:#3c365e,color:#fff,stroke:#b6a9ef
    classDef data fill:#16514e,color:#fff,stroke:#87e6c1
    classDef output fill:#1d5a46,color:#fff,stroke:#9becb4
~~~

### Verification workflow

The verification pipeline operates on **developer-approved checks**, not inferred test results.

~~~mermaid
flowchart TD
    REQ["Requirements"]:::input --> MAN["Trusted check manifest"]:::process
    MAN --> RUN["Run declared checks"]:::process
    RUN --> RECORD["Exit codes · timestamps · bounded logs"]:::record
    RECORD --> RES{"Evidence status"}:::decision
    RES -->|zero exit| OK["Passed"]:::pass
    RES -->|failure / timeout| FAIL["Failed"]:::fail
    RES -->|explicit skip| SKIP["Not run"]:::warn
    RES -->|missing / cannot launch| UNKNOWN["Not verifiable"]:::warn
    OK --> REPORT["Requirements-linked evidence report"]:::result
    FAIL --> REPORT
    SKIP --> REPORT
    UNKNOWN --> REPORT

    classDef input fill:#183b5f,color:#fff,stroke:#6dbef5
    classDef process fill:#184763,color:#fff,stroke:#70cfee
    classDef record fill:#35436a,color:#fff,stroke:#b2baf6
    classDef decision fill:#433657,color:#fff,stroke:#d0b3f5
    classDef pass fill:#175844,color:#fff,stroke:#83e8b5
    classDef fail fill:#672d3b,color:#fff,stroke:#f8a4b1
    classDef warn fill:#6b4c21,color:#fff,stroke:#f3ca82
    classDef result fill:#0f555b,color:#fff,stroke:#65e0df
~~~

**Important distinction:** a dependency edge is evidence of a source import—not proof of a runtime failure. A zero exit code is evidence that the selected command succeeded—not a blanket proof that the entire application is correct.

---

## Engineering toolkit

### ForgeGraph — repository understanding

**ForgeGraph** builds a local source graph using the TypeScript compiler API. It indexes named functions, classes, interfaces, type aliases, enums, and selected top-level variables; captures source locations; and resolves supported relative imports.

**How it works**

- Scans supported JavaScript and TypeScript files while excluding common generated directories and symlinked entries.
- Parses declarations and static or string-literal import expressions.
- Resolves local module targets and records import edges.
- Saves symbol and import metadata in a gitignored local cache.
- Searches symbol names and finds direct or transitive dependents.

~~~cmd
npm run forgegraph -- index .
npm run forgegraph -- search buildGraph .
npm run forgegraph -- impact packages/core/forgegraph/index.mjs .
npm run forgegraph -- stats . --json
~~~

**Real-world use:** finding a shared function, locating its declaration, or preparing to modify a common module.

The index covers supported JavaScript/TypeScript source patterns. It is not a complete cross-language call graph or semantic vector search engine.

[Full ForgeGraph guide](docs/forgeai/forgegraph.md)

### ForgeImpact — change impact analysis

**ForgeImpact** evaluates a tracked Git diff or an explicit list of repository-relative files against the local dependency graph.

It reports the changed inputs, indexed and unindexed files, shortest transitive dependency depth, potentially affected importers, related indexed tests, and unresolved-import warnings.

~~~cmd
npm run forgeimpact -- --base HEAD
npm run forgeimpact -- --files packages/core/forgegraph/index.mjs --json
~~~

**Real-world use:** discovering which modules might need review when a shared utility, API helper, or type is modified.

Changes to files not represented in ForgeGraph are flagged. Untracked files and dynamic dependencies require separate inspection.

### ForgeVerify — actual test evidence

**ForgeVerify** executes checks explicitly described by a trusted JSON manifest. Each check is associated with requirements and contributes real process outcomes to a local report.

| Evidence field | What it captures |
| :-- | :-- |
| Check identity | The validation operation requested |
| Execution record | Command, arguments, timestamps and duration |
| Outcome | Exit code and passed / failed / not-run / not-verifiable state |
| Output | Bounded stdout and stderr excerpts |
| Requirement linkage | Which requirements each check supports |

~~~cmd
npm run forgeverify -- docs/forgeai/checks.example.json
npm run forgeverify -- docs/forgeai/checks.example.json --json --no-save
~~~

Output is stored under <code>.forgeai/verification-latest.json</code> unless saving is disabled.

**Real-world use:** verifying a refactor, gathering acceptance-test evidence, and documenting what remains untested.

The commands execute with the current user's system permissions. Inspect any manifest before running it.

[Impact and verification guide](docs/forgeai/verification.md)

### ForgeRouter — deliberate model selection

**ForgeRouter** filters configured models before ranking them. It evaluates declared privacy classification, provider permissions, context capacity, required capabilities, cost and latency estimates, and task-specific quality evidence.

~~~cmd
npm run forgerouter -- docs/forgeai/router.example.json --json
~~~

Its output includes a selected model, eligible alternatives, rejected candidates with reasons, and whether sensitive remote execution requires additional approval.

#### Guarded model launch

An optional launcher starts the existing coding assistant with a selected, configured model. **It previews by default and does not silently contact a model provider.**

~~~cmd
npm run forgerouter:launch -- --config docs/forgeai/router.example.json
~~~

To launch a genuine session, supply your configured provider/model identifiers and add <code>--execute</code>. Remote usage also requires <code>--allow-remote</code>; sensitive remote usage requires a permissive policy and an additional <code>--allow-sensitive-remote</code> flag. The existing runtime's authentication and tool approvals remain active.

**Real-world use:** deciding when a local model is appropriate versus a remote one, or enforcing explicit data-sharing decisions.

Model quality and pricing inputs are user-provided estimates; selection is not automatic per-turn model switching.

### ForgeBench — reproducible engineering evaluation

**ForgeBench** compares recorded observations for the **same task set** using declared baseline/candidate identities, pinned Git revisions, acceptance checks, regression checks, and available resource metrics.

~~~cmd
npm run forgebench -- docs/forgeai/bench.example.json --json --require-complete
~~~

It preserves incomplete tasks and unavailable evidence rather than presenting missing measurements as success.

#### Execute checks against pinned revisions

A separate runner uses temporary Git worktrees and a local digest-pinned Docker image to execute the same declared checks for existing baseline and candidate commits.

~~~cmd
npm run forgebench:run -- docs/forgeai/bench-run.example.json
~~~

This command previews the run. Execution requires a trusted manifest with real commit and image digests plus <code>--execute</code>.

**Real-world use:** collecting comparable acceptance/regression evidence between two implementations without changing the active working tree.

The included examples use synthetic values and do not establish actual provider performance. The runner executes checks, not autonomous software issue-solving agents.

[Model routing and benchmark guide](docs/forgeai/model-evaluation.md)

---

## Getting started

### Prerequisites

| Requirement | Purpose |
| :-- | :-- |
| **Node.js (supported LTS)** | Runs the CLI and workspace tooling |
| **Git** | Repository cloning, diffs and worktrees |
| **Corepack and pnpm** | Installs the workspace's pinned dependencies |
| **Configured AI provider or local backend** | Required for interactive model assistance |
| **Docker (optional)** | Required only to execute containerized benchmark checks |

### Clone, install and launch

~~~cmd
git clone https://github.com/pushkkal0201-bit/ForgeAI.git
cd ForgeAI

corepack enable
corepack pnpm install --frozen-lockfile

npm run build
npm run forgeai
~~~

Once the CLI opens, configure or use an existing provider account as required by that provider. Permission prompts remain in effect.

Run the source-oriented developer entrypoint with:

~~~cmd
npm run forgeai:dev
~~~

### Validate your installation

~~~cmd
npm run forgeai:check

npm run forgegraph:test
npm run forgeimpact:test
npm run forgeverify:test
npm run forgerouter:test
npm run forgerouter:runtime-test
npm run forgebench:test
npm run forgebench:runner-test
npm run p3:smoke

npm run build
npm run typecheck
~~~

CI badges show the status of configured GitHub Actions workflows; they do not guarantee that every optional integration works in a specific environment.

---

## How ForgeAI works on a real task

**Scenario:** you need to change a common TypeScript helper without overlooking dependent files.

| Activity | Command or approach | Expected artifact |
| :-- | :-- | :-- |
| Understand the repository | <code>npm run forgegraph -- index .</code> | Local symbol and import index |
| Locate a declaration | <code>npm run forgegraph -- search parseSource .</code> | File and line references |
| Inspect dependent modules | <code>npm run forgeimpact -- --files packages/core/forgegraph/index.mjs</code> | Potential consumers and related tests |
| Investigate and implement | <code>npm run forgeai</code> | Reviewable code changes through the coding assistant |
| Verify trusted checks | <code>npm run forgeverify -- docs/forgeai/checks.example.json</code> | Exit codes, logs and requirement evidence |
| Compare implementations | <code>npm run forgebench -- docs/forgeai/bench.example.json --json</code> | Matched-task comparison report |

This is a **developer-directed workflow**: these utilities are composable, but they are not automatically executed together on every prompt. Use a verification manifest that covers the requirements of the actual change; the included manifest demonstrates the mechanics.

---

## Technology stack

| Area | Technologies | Role |
| :-- | :-- | :-- |
| **Core platform** | TypeScript, JavaScript, Node.js | Coding runtime, CLI, engineering utilities |
| **Terminal experience** | React, Ink | Interactive command-line interface |
| **Source analysis** | TypeScript Compiler API, AST parsing, SHA-256 | Symbol extraction, import graph, incremental metadata reuse |
| **AI integration** | Multiple provider protocols, OpenAI-compatible interfaces, local model backends | AI-assisted software development |
| **Extensibility** | MCP, skills, hooks, optional LSP | Additional tools and developer context |
| **Quality and testing** | Node.js test runner, Vitest, GitHub Actions | Automated checks and regression testing |
| **Isolation and source control** | Git, Git worktrees, Docker | Safe review surfaces and reproducible checks |
| **Package architecture** | pnpm workspaces, TypeScript / Python / Java SDKs | Modular code and client integration |

### Project structure

~~~text
ForgeAI/
├── assets/
│   ├── forgeai-mark.svg         # Identity mark
│   └── forgeai-banner.svg       # Hero artwork
├── packages/
│   ├── cli/                     # Interactive terminal interface
│   ├── core/
│   │   ├── src/                 # Agent runtime, tools and model interfaces
│   │   ├── forgegraph/          # Symbol and dependency index
│   │   ├── forgeimpact/         # Changed-file impact analysis
│   │   ├── forgeverify/         # Requirement-linked evidence
│   │   ├── forgerouter/         # Model scoring and guarded launcher
│   │   └── forgebench/          # Paired evaluation and check runner
│   ├── web-shell/               # Browser interface components
│   ├── acp-bridge/              # Agent-client communication
│   └── sdk-*/                   # Programmatic clients
├── docs/forgeai/               # Technical guides and examples
├── scripts/                    # Workspace entrypoints and checks
└── .github/workflows/          # Continuous integration
~~~

---

## Security and control

ForgeAI treats automated code execution and model access as operations that deserve explicit boundaries.

- **Permissions:** interactive tool execution uses the configured runtime approval policies.
- **Local analysis:** ForgeGraph and ForgeImpact inspect source structure without sending the indexed code to external APIs.
- **Verification integrity:** ForgeVerify records actual process outcomes and does not treat a skipped check as passed.
- **Remote consent:** ForgeRouter's guarded launcher requires affirmative opt-in before remote model use.
- **Benchmark isolation:** the optional Docker runner uses pinned local images, temporary worktrees, disabled networking and resource restrictions.
- **Local evidence:** generated graph indexes and validation reports are gitignored by default.

**Safety note:** trusted validation manifests can execute arbitrary programs under your user account. Docker restrictions reduce risk but do not guarantee isolation against malicious code. Review credentials, tool approvals and logs before using unfamiliar repositories or sharing reports.

---

## Documentation

| Resource | What it covers |
| :-- | :-- |
| [Architecture](docs/forgeai/architecture.md) | Platform boundaries and module contracts |
| [ForgeGraph](docs/forgeai/forgegraph.md) | Symbol extraction, import resolution, caching and queries |
| [ForgeImpact + ForgeVerify](docs/forgeai/verification.md) | Changed-file analysis and verification evidence |
| [ForgeRouter + ForgeBench](docs/forgeai/model-evaluation.md) | Routing policy, guarded execution and benchmark interpretation |
| [Developer setup](docs/forgeai/development.md) | Installation, commands and validation |

## Contributing

Issues, reproducible bug reports, technical documentation improvements, and focused pull requests are welcome. Please describe the intended behavior, explain key implementation decisions, and include the validation commands you actually ran.

Project licensing terms and required notices are available in the repository.

---

<div align="center">

### FORGEAI

**Code intelligence · Controlled automation · Verifiable engineering**

Maintained by **[pushkkal0201-bit](https://github.com/pushkkal0201-bit)**

[Repository](https://github.com/pushkkal0201-bit/ForgeAI) · [Issues](https://github.com/pushkkal0201-bit/ForgeAI/issues) · [License](LICENSE) · [Notices](ATTRIBUTION.md)

<sub>Built for developers who want to understand changes—and inspect the evidence behind them.</sub>

</div>
