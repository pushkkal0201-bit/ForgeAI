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

**[Overview](#overview) · [Capabilities](#capabilities) · [Architecture](#architecture) · [Engineering Toolkit](#engineering-toolkit) · [Getting Started](#getting-started) · [CLI Reference](#command-reference) · [Tech Stack](#technology-stack) · [Security](#security-and-control)**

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

### The engineering difference

The platform is designed around a distinction that matters in professional software development: **a plausible patch is not necessarily a verified patch**. Source indexing can explain where a change belongs, dependency analysis can identify likely consumers, and check execution can show precisely which criteria were tested.

| Stage | Question answered | Artifact produced | What it does not prove |
| :-- | :-- | :-- | :-- |
| Understand | Where is the code and what imports it? | Declarations, source locations, graph edges | Complete runtime call relationships |
| Assess | Which files and tests deserve review? | Reverse-import dependencies and review shortlist | Every possible regression |
| Implement | What modification is appropriate? | Developer-reviewed patch and diff | Correctness without testing |
| Verify | Which checks passed or failed? | Exit codes, bounded logs and requirement status | Correctness of untested behavior |
| Evaluate | How do existing implementations compare? | Matched observations and benchmark evidence | Broad superiority from a small fixture |

<div align="center">
<img src="assets/forgeai-engineering-loop.svg" width="100%" alt="ForgeAI engineering intelligence modules and developer control"/>
<sub>Conceptual engineering map. Each analysis or execution module can be used independently.</sub>
</div>

### Architectural philosophy

**Deterministic where possible.** Repository parsing, imported-file traversal, validation aggregation and benchmark summarization should return inspectable results without requiring a generative model to invent relationships.

**Agentic where useful.** The coding assistant handles open-ended explanation, implementation and tool use, subject to existing authentication and permission controls.

**Composable by default.** A developer can run a graph query alone, validate a check manifest in CI, or use the agent interactively. The entire project is not dependent on a single monolithic workflow.

**Traceability over presentation.** Real source paths, named checks, timestamps, exit codes and incomplete evidence are more useful than polished but ungrounded success percentages.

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

### How features work together

| Engineering capability | Deterministic / model-driven | Can run without an AI provider? | Execution boundary |
| :-- | :-- | :--: | :-- |
| Code indexing and symbol lookup | Deterministic source parsing | Yes | Local source reads |
| Reverse-import impact analysis | Deterministic graph traversal | Yes | Local reads and optional Git diff |
| Requirement-linked verification | Deterministic process evidence | Yes | Explicitly approved process commands |
| Model policy recommendation | Deterministic metadata filtering and scoring | Yes | No provider request |
| Selected-model launch | Coding runtime and configured model | No, for inference | Explicit execution and remote consent |
| Offline benchmark summary | Deterministic comparison | Yes | Supplied dataset only |
| Pinned-revision check runner | Deterministic command execution | Yes | Explicit Docker and Git worktree execution |
| Interactive coding agent | AI-assisted | Requires configured provider/backend | Runtime tool approvals |

> [!TIP]
> Use ForgeGraph and ForgeImpact to narrow a review, ForgeVerify to record what actually ran, and ForgeBench only when you have a meaningful matched-task evaluation. These are distinct tools rather than a promise of one-click universal correctness.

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

### Interactive coding request lifecycle

The conversational runtime and standalone intelligence utilities have separate responsibilities. A typical coding session involves the developer, the CLI, a configured model and optionally repository tools.

~~~mermaid
sequenceDiagram
    autonumber
    actor Developer
    participant CLI as ForgeAI CLI
    participant Agent as Coding-agent runtime
    participant Provider as Configured model
    participant Tools as Local repository tools

    Developer->>CLI: Describe task
    CLI->>Agent: Task + session context
    Agent->>Provider: Send configured model request
    Provider-->>Agent: Response or tool intent
    opt Repository tool requested
        Agent-->>CLI: Ask for approval where required
        CLI-->>Developer: Display operation
        alt Authorized
            Developer-->>CLI: Approve
            Agent->>Tools: Read, edit, inspect or execute
            Tools-->>Agent: Tool result / diff / output
        else Denied
            Developer-->>CLI: Deny
            CLI-->>Agent: Tool unavailable
        end
    end
    Agent-->>CLI: Findings and summary
    CLI-->>Developer: Reviewable result
~~~

Actual approvals depend on the local runtime policy. This diagram does not imply every tool request always requires the same interaction.

### Developer-controlled engineering cycle

~~~mermaid
flowchart LR
    G["Find source<br/>ForgeGraph"]:::graph --> I["Inspect dependents<br/>ForgeImpact"]:::graph
    I --> A["Implement and review<br/>Coding assistant"]:::agent
    A --> V["Run trusted checks<br/>ForgeVerify"]:::verify
    V --> Q{"Evidence outcome"}:::decision
    Q -->|"Passed"| R["Review & commit"]:::success
    Q -->|"Failed / incomplete"| E["Investigate logs"]:::warning
    E --> A
    R -. "Compare when useful" .-> B["ForgeBench"]:::verify
    classDef graph fill:#143c57,stroke:#5cdafa,color:#fff
    classDef agent fill:#344164,stroke:#b6aafa,color:#fff
    classDef verify fill:#195346,stroke:#82e9bc,color:#fff
    classDef decision fill:#46375f,stroke:#bbacf4,color:#fff
    classDef success fill:#1c5940,stroke:#97f3be,color:#fff
    classDef warning fill:#644823,stroke:#ebc07f,color:#fff
~~~

This is a **developer-directed workflow**. Each tool can also be used independently, and no single command promises automatic end-to-end orchestration.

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

#### ForgeGraph internals: from source to queryable graph

<div align="center">
<img src="assets/forgeai-source-map.svg" width="100%" alt="Illustrative file dependency network with symbol metadata and related indexed test"/>
<sub>Illustrative dependency view, not a captured source scan or performance measurement.</sub>
</div>

The indexing pipeline separates file discovery, parse record construction and edge resolution. It uses the TypeScript compiler API rather than extracting declarations from unstructured prose.

~~~mermaid
flowchart TB
    SOURCE["Repository root"]:::input --> DISCOVER["Discover supported JS/TS files"]:::step
    DISCOVER --> LIMIT["Skip symlinks, common generated folders<br/>and oversized or binary-like files"]:::step
    LIMIT --> HASH["SHA-256 content digest"]:::step
    HASH --> SAME{"Hash matches cache?"}:::decision
    SAME -->|"Yes"| REUSE["Reuse previously parsed declarations"]:::cache
    SAME -->|"No"| AST["Parse AST and extract symbol/import records"]:::step
    REUSE --> MERGE["Current file record set"]:::data
    AST --> MERGE
    MERGE --> RESOLVE["Resolve relative file imports"]:::step
    RESOLVE --> CACHE[("Local graph metadata")]:::cache
    RESOLVE --> FIND["Symbol search"]:::result
    RESOLVE --> REVERSE["Reverse import traversal"]:::result
    classDef input fill:#193554,stroke:#7ccff3,color:#fff
    classDef step fill:#245075,stroke:#8bb9ef,color:#fff
    classDef decision fill:#45365d,stroke:#bba8f2,color:#fff
    classDef cache fill:#41385f,stroke:#b5a4eb,color:#fff
    classDef data fill:#175451,stroke:#83e5d2,color:#fff
    classDef result fill:#1b5845,stroke:#82e7bc,color:#fff
~~~

**Indexed metadata**

| Data | Example meaning | Why it matters |
| :-- | :-- | :-- |
| Relative file path | Module location inside the scanned repository | Grounded navigation |
| SHA-256 digest | Content identity for the scanned file | Incremental parse reuse |
| Symbol name and kind | Function, class, interface, type or selected variable | Declaration discovery |
| Line and column | Parser-derived source position | Direct source inspection |
| Import specifier | Literal relative module reference | Graph-edge resolution |
| Directed edge | Importing file → imported file | Dependency analysis |
| Unresolved relative import | Reference with no indexed target | Coverage warning |

**Graph interpretation.** For a dependency A → B, A imports B. The reverse graph is useful when B changes: A may need inspection. A chain of reverse edges represents **transitive import relationships**, not a guaranteed runtime call sequence.

**Cache characteristics.** Unchanged files can reuse previously parsed symbol/import records, but file content is still read and hashed when the index is refreshed. The graph is stored as local JSON under <code>.forgeai/graph.json</code>, not in a networked graph database.

**Boundaries.** The dedicated indexer handles supported JavaScript/TypeScript source patterns and local relative imports. It does not claim complete call graphs, framework alias resolution, cross-language analysis, vector embeddings or semantic GraphRAG. These boundaries matter when interpreting results or building additional tooling.

### ForgeImpact — change impact analysis

**ForgeImpact** evaluates a tracked Git diff or an explicit list of repository-relative files against the local dependency graph.

It reports the changed inputs, indexed and unindexed files, shortest transitive dependency depth, potentially affected importers, related indexed tests, and unresolved-import warnings.

~~~cmd
npm run forgeimpact -- --base HEAD
npm run forgeimpact -- --files packages/core/forgegraph/index.mjs --json
~~~

**Real-world use:** discovering which modules might need review when a shared utility, API helper, or type is modified.

Changes to files not represented in ForgeGraph are flagged. Untracked files and dynamic dependencies require separate inspection.

#### ForgeImpact: how potential consumers are identified

ForgeImpact accepts either a tracked Git diff or an explicit path list. It matches the changed paths against ForgeGraph, traverses reverse import edges, and returns paths that might deserve review.

~~~mermaid
flowchart TB
    FILES["Changed files"]:::start --> MODE{"Input mode"}:::decision
    MODE -->|"Git diff"| TRACKED["Tracked staged / unstaged paths"]:::process
    MODE -->|"Explicit list"| LIST["Developer-supplied paths"]:::process
    TRACKED --> MATCH["Match indexed source files"]:::process
    LIST --> MATCH
    MATCH --> FOUND{"Present in graph?"}:::decision
    FOUND -->|"Yes"| WALK["Traverse reverse imports"]:::process
    FOUND -->|"No"| WARN["Flag unindexed input"]:::warn
    WALK --> DEP["Dependents + shortest depth"]:::out
    WALK --> TEST["Related indexed tests"]:::out
    DEP --> REPORT["JSON impact report"]:::out
    TEST --> REPORT
    WARN --> REPORT
    classDef start fill:#143a59,stroke:#7cdbf3,color:#fff
    classDef decision fill:#43365e,stroke:#c0acf2,color:#fff
    classDef process fill:#224665,stroke:#7faee0,color:#fff
    classDef warn fill:#604623,stroke:#edc37c,color:#fff
    classDef out fill:#1a5647,stroke:#83e9bb,color:#fff
~~~

**Report interpretation**

| Output | Meaning | Follow-up action |
| :-- | :-- | :-- |
| Changed files | Git-tracked or explicitly named paths | Verify the intended review scope |
| Potential dependents | Files importing a changed module directly or transitively | Read callers and inspect contracts |
| Dependency depth | Shortest number of reverse-import hops | Prioritize direct consumers |
| Related indexed tests | Test-like files in the discovered dependency region | Inspect and execute relevant tests |
| Unindexed changes | Files that are not in ForgeGraph | Review manually and identify coverage gaps |
| Unresolved imports | Relative references that could not be matched | Avoid relying on a supposedly complete graph |

**Limitations:** untracked files are not included by the default Git diff, and dynamic behavior can be invisible to static import analysis. Suggested tests are not automatically executed by ForgeImpact.

**Practical example:** after modifying a shared validation helper, use an explicit file list to identify immediate consumers. Inspect the suggested tests, then run a trusted project-specific verification manifest. ForgeImpact's purpose is to make review more targeted, not to replace test coverage.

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

#### ForgeVerify: the evidence contract

<div align="center">
<img src="assets/forgeai-evidence-model.svg" width="100%" alt="Illustrative verification dashboard with check statuses and evidence fields"/>
<sub>Conceptual evidence report illustrating status semantics; not a live test result.</sub>
</div>

~~~mermaid
sequenceDiagram
    autonumber
    actor Developer
    participant Manifest as Trusted check manifest
    participant Verify as ForgeVerify
    participant OS as Local subprocess
    participant Evidence as Evidence report

    Developer->>Manifest: Define checks and requirement links
    Developer->>Verify: Execute manifest
    Verify->>Manifest: Validate declarations
    loop Each configured check
        alt Explicit skip
            Verify->>Evidence: Record not_run with reason
        else Execute
            Verify->>OS: Spawn executable and args (no shell)
            OS-->>Verify: Exit code, duration and bounded output
            Verify->>Evidence: Record executed result
        end
    end
    Verify->>Evidence: Map outcomes to requirements
    Evidence-->>Developer: Passed, failed, not run or not verifiable
~~~

| Result state | What it means | Why the distinction matters |
| :-- | :-- | :-- |
| **Passed** | The declared subprocess exited successfully | There is concrete evidence for that specific check |
| **Failed** | Exit status indicates failure or the check timed out | The relevant requirement cannot be treated as passing |
| **Not run** | Check was explicitly skipped | There is no execution evidence |
| **Not verifiable** | Missing evidence, invalid working directory or launch failure | A success claim would be unsupported |

**Manifest structure:** a list of named checks with commands and argument arrays; a list of named requirements pointing to those checks; optional explicit skip reasons and timeouts. Use the committed [example manifest](docs/forgeai/checks.example.json) as a syntax reference.

**Evidence file:** the default report is written to <code>.forgeai/verification-latest.json</code> and includes timestamps, command identity, exit status, bounded output and requirement links. It can contain sensitive log details—inspect it before sharing.

> [!WARNING]
> ForgeVerify executes the commands you explicitly give it with your account's permissions. It avoids shell interpolation but is **not a sandbox** and does not prevent a trusted manifest from launching powerful programs.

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

#### ForgeRouter: policy evaluation and consent

~~~mermaid
flowchart TD
    TASK["Task profile<br/>kind · sensitivity · capabilities · tokens"]:::input
    CATALOG["Model catalog<br/>providers · capacity · estimates · evidence"]:::input
    TASK --> POLICY["Apply provider and privacy rules"]:::process
    CATALOG --> POLICY
    POLICY --> PRIVATE{"Sensitive task?"}:::decision
    PRIVATE -->|"Yes"| LOC{"Remote allowed by policy?"}:::decision
    PRIVATE -->|"No"| CAP["Check capability and context"]:::process
    LOC -->|"No"| LOCAL["Keep local candidates"]:::safe
    LOC -->|"Yes"| CAP
    LOCAL --> CAP
    CAP --> LIMITS["Cost and latency eligibility"]:::process
    LIMITS --> SCORE["Evidence-weighted recommendation"]:::process
    SCORE --> RESULT["Selected model + rejected reasons"]:::output
    RESULT --> REQUEST{"Explicit launch?"}:::decision
    REQUEST -->|"No"| PREVIEW["Preview only"]:::safe
    REQUEST -->|"Yes"| GATE["Consent flags and runtime approvals"]:::process
    GATE --> SESSION["Start configured model session"]:::output
    classDef input fill:#1c3a58,stroke:#82d0f4,color:#fff
    classDef process fill:#214867,stroke:#8cb5ec,color:#fff
    classDef decision fill:#44355b,stroke:#bfaff3,color:#fff
    classDef safe fill:#1b5843,stroke:#9bebb9,color:#fff
    classDef output fill:#155657,stroke:#72e8d7,color:#fff
~~~

ForgeRouter separates **recommendation** from **model invocation**. The standalone selector makes no model calls. The guarded launcher starts the existing coding runtime only after explicit execution, and remote use requires additional consent.

| Decision input | Expected data | Failure / exclusion behavior |
| :-- | :-- | :-- |
| Task sensitivity | Public, internal or confidential | Sensitive tasks prefer local candidates by default |
| Provider allow/block list | Explicit provider names | Disallowed candidates are removed before scoring |
| Context estimate | Input and output token estimates | Insufficient context is rejected |
| Required capabilities | Required tool or code capabilities | Missing capabilities are reported |
| Estimated cost | Caller-supplied per-token pricing metadata | Unknown or over-budget candidates can be excluded |
| Latency estimate | Caller-supplied expected latency | Missing or over-limit estimates can be excluded |
| Quality evidence | Success rate, sample count, evidence reference | Missing data cannot be treated as proven quality |

These fields are **configuration metadata**, not independently audited pricing or provider-locality facts. For actual use, replace demonstration model IDs with real models already configured in the runtime. The selection occurs at session launch rather than automatically switching providers on each turn.

For confidential source code, a remote provider requires both a permissive policy and separate launch consent flags. Existing tool approvals continue to apply.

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

#### ForgeBench: matching tasks and collecting check outcomes

~~~mermaid
flowchart TB
    TASKS["Declared task set and pinned revisions"]:::input
    TASKS --> BASE["Baseline observations"]:::base
    TASKS --> CAND["Candidate observations"]:::candidate
    BASE --> BA["Acceptance / regression checks"]:::check
    CAND --> CA["Acceptance / regression checks"]:::check
    BA --> MATCH["Match on task identifier"]:::process
    CA --> MATCH
    MATCH --> EVIDENCE{"Complete comparable evidence?"}:::decision
    EVIDENCE -->|"No"| MISSING["Mark incomplete and retain task"]:::warn
    EVIDENCE -->|"Yes"| METRICS["Aggregate completion and failures<br/>cost / time where available"]:::process
    METRICS --> REPORT["Evaluation report + fingerprint"]:::out
    MISSING --> REPORT
    classDef input fill:#163957,stroke:#6ad8fa,color:#fff
    classDef base fill:#284466,stroke:#8bb4ed,color:#fff
    classDef candidate fill:#1c5147,stroke:#83e9c1,color:#fff
    classDef check fill:#2a435f,stroke:#9ab5e2,color:#fff
    classDef process fill:#24506b,stroke:#8dcde8,color:#fff
    classDef decision fill:#44365e,stroke:#bca7f0,color:#fff
    classDef warn fill:#654923,stroke:#edc380,color:#fff
    classDef out fill:#16594c,stroke:#7fecc7,color:#fff
~~~

### Pinned-worktree execution sequence

~~~mermaid
sequenceDiagram
    autonumber
    actor Developer
    participant Runner as ForgeBench
    participant Git as Local Git
    participant Docker as Local Docker daemon
    participant Evidence as Local evidence JSON
    Developer->>Runner: Preview trusted run manifest
    Developer->>Runner: Explicitly authorize execution
    Runner->>Git: Verify pinned base and contender commits
    Runner->>Docker: Verify locally available digest-pinned image
    loop Each contender
        Runner->>Git: Create detached temporary worktree
        loop Each declared check
            Runner->>Docker: Run with container restrictions
            Docker-->>Runner: Exit status and bounded logs
        end
        Runner->>Git: Remove temporary worktree
    end
    Runner->>Evidence: Store matched observations
    Evidence-->>Developer: Report path, results and caveats
~~~

### Evaluation integrity

A comparison is only meaningful if the contenders use the same declared tasks, acceptance criteria and relevant environment constraints. Missing observations remain incomplete, rather than becoming implicit passes. Cost and latency fields are summarized only when supplied sufficiently for the requested metric.

**Evidence does not authenticate itself.** The offline evaluator checks the shape and consistency of supplied observations; it does not independently verify external evidence references. Synthetic examples are deliberately unsuitable for real-world model superiority claims.

**Actual runner scope:** the opt-in Docker runner evaluates **already-existing** pinned source revisions. It does not automatically modify code or invoke an autonomous coding agent to solve benchmark issues. Containers have additional restrictions, but are not an absolute protection against malicious code.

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

npm run build
npm run typecheck
~~~

CI badges show the status of configured GitHub Actions workflows; they do not guarantee that every optional integration works in a specific environment.

---

## Command reference

All commands below run from the ForgeAI repository root unless another directory is supplied.

| Command | Action | Side effects |
| :-- | :-- | :-- |
| <code>npm run forgegraph -- index .</code> | Build or refresh local source index | Writes local graph cache |
| <code>npm run forgegraph -- search buildGraph .</code> | Search indexed declarations | May refresh local graph cache |
| <code>npm run forgegraph -- stats . --json</code> | Return graph statistics | May refresh local graph cache |
| <code>npm run forgeimpact -- --base HEAD</code> | Examine tracked Git changes | Read-only analysis plus index refresh |
| <code>npm run forgeimpact -- --files src/service.ts</code> | Assess selected changed file | Read-only analysis plus index refresh |
| <code>npm run forgeverify -- docs/forgeai/checks.example.json</code> | Run trusted check manifest | **Executes declared commands** and stores evidence |
| <code>npm run forgerouter -- docs/forgeai/router.example.json --json</code> | Recommend an eligible model | No provider call |
| <code>npm run forgerouter:launch -- --config docs/forgeai/router.example.json</code> | Preview guarded model launch | No model invocation |
| <code>npm run forgebench -- docs/forgeai/bench.example.json --json</code> | Analyze recorded task observations | No task execution |
| <code>npm run forgebench:run -- docs/forgeai/bench-run.example.json</code> | Preview pinned check runner | No actual check execution |

### Command-line reproducibility

For a repository change, use the same source revision or tracked diff when recording impact output. For a verification report, preserve the exact manifest and relevant environment. For a benchmark comparison, pin each candidate revision, use identical checks, and retain failed or missing observations.

### What is executed where?

| Tool | Indexes source | May run system commands | Contacts a model provider directly |
| :-- | :--: | :--: | :--: |
| ForgeGraph | Yes | No | No |
| ForgeImpact | Uses ForgeGraph | Git in diff mode | No |
| ForgeVerify | Depends on manifest | **Yes** | Only if a trusted manifest specifically invokes such a program |
| ForgeRouter recommendation | No | No | No |
| ForgeRouter preview | No | No | No |
| Approved ForgeRouter launch | Runtime dependent | **Yes** | Via the configured coding runtime, subject to consent |
| ForgeBench offline evaluator | Supplied dataset | No | No |
| ForgeBench runner preview | Supplied manifest | No task execution | No |
| Approved ForgeBench check runner | Git worktrees | **Yes**, Docker and Git | No provider calls through the runner; container network is disabled |

### Local evidence files

| Artifact | Default location | Contains |
| :-- | :-- | :-- |
| Graph index | <code>.forgeai/graph.json</code> | Relative paths, symbols, hashes and imports |
| Verification evidence | <code>.forgeai/verification-latest.json</code> | Check results, command information and logs |
| Benchmark run evidence | <code>.forgeai/bench-runs-*.json</code> | Pinned revision checks and comparison data |

Do not commit generated evidence without reviewing its content. Even a report without full source text may reveal internal paths, identifiers or sensitive output.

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

## Practical engineering scenarios

### Scenario: review a change to a shared API helper

**The problem:** one modified helper can affect several consumers that are easy to miss.

**A structured response:** use ForgeGraph to locate the helper; use ForgeImpact to trace importers; review the affected modules; use the coding assistant to propose a patch; run project-relevant ForgeVerify checks.

**What the developer gains:** an explicit review surface and recorded test evidence, not merely a generated explanation that the patch should work.

### Scenario: onboard to an unfamiliar TypeScript service

**The problem:** searching for a symbol gives a file name, but not the relationships around it.

~~~cmd
npm run forgegraph -- index D:\Projects\MyService
npm run forgegraph -- search createServer D:\Projects\MyService
npm run forgegraph -- stats D:\Projects\MyService --json
~~~

**What the developer gains:** a searchable declaration catalog and import graph to guide reading. The index supplements architectural documentation and runtime debugging; it does not replace them.

### Scenario: prevent accidental remote code sharing

**The problem:** a task may contain internal source or confidential implementation details.

**A structured response:** classify the routing task appropriately, provide a verified catalog of local and remote model options, review the selected candidate, and require explicit remote consent where applicable.

**What the developer gains:** clear data-sharing decisions instead of opaque automatic provider selection.

### Scenario: compare two revisions for regressions

**The problem:** a change appears faster or cleaner, but that impression is difficult to reproduce.

**A structured response:** pin the baseline and candidate commits; define acceptance and regression checks; use the opt-in ForgeBench runner with a trusted local Docker image; then inspect the collected evidence.

**What the developer gains:** matched task outcomes and a reproducible basis for comparison. If measurement data is absent or environments differ, those limits must be reported rather than hidden.

### What a good engineering report contains

A credible change report should answer all of the following:

- What source files changed?
- Which dependent modules were considered and why?
- Which requirements were tested?
- Which commands actually ran?
- What failed, was skipped, or could not be verified?
- Which checks are still needed before release?
- What evidence supports any cost or performance claim?

ForgeAI's components help collect different parts of that answer, while developer judgment remains necessary to interpret them.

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

### Trust boundary map

~~~mermaid
flowchart TB
    DEV["Developer + configured policies"]:::user
    REPO["Local repository"]:::data
    GRAPH["ForgeGraph / ForgeImpact"]:::local
    VERIFY["ForgeVerify trusted checks"]:::exec
    ROUTE["ForgeRouter recommendation"]:::local
    SESSION["Approved coding session"]:::exec
    REMOTE["Remote provider if authorized"]:::remote
    BENCH["ForgeBench container runner"]:::exec
    EVIDENCE["Local metadata and evidence"]:::data

    REPO --> GRAPH --> EVIDENCE
    DEV --> VERIFY --> EVIDENCE
    DEV --> ROUTE
    ROUTE -. "explicitly approved launch" .-> SESSION
    DEV --> SESSION
    SESSION -. "provider request" .-> REMOTE
    DEV -. "remote consent" .-> REMOTE
    DEV --> BENCH --> EVIDENCE

    classDef user fill:#163754,stroke:#72d8f2,color:#fff
    classDef data fill:#224660,stroke:#88c0e2,color:#fff
    classDef local fill:#195344,stroke:#8be7c0,color:#fff
    classDef exec fill:#42365b,stroke:#baaff3,color:#fff
    classDef remote fill:#623a43,stroke:#f6a9b7,color:#fff
~~~

### Security checklist

- Review the repository and Git history for accidentally committed credentials. Resolve any valid secret-scanning alerts by revoking or rotating secrets as appropriate.
- Review the check manifest before ForgeVerify executes it. Avoid interpreting no-shell execution as sandbox isolation.
- Confirm the actual configured provider, endpoint and locality before accepting ForgeRouter recommendations for sensitive code.
- Keep permission approvals enabled for commands that can modify files or access the environment.
- Use trusted source revisions and local pinned Docker images for benchmark check execution.
- Inspect logs, source paths and generated reports for confidential information before publishing.
- Treat a successful unit test as evidence for that check, not as a universal guarantee of safety or correctness.

## Documentation

| Resource | What it covers |
| :-- | :-- |
| [Architecture](docs/forgeai/architecture.md) | Platform boundaries and module contracts |
| [ForgeGraph](docs/forgeai/forgegraph.md) | Symbol extraction, import resolution, caching and queries |
| [ForgeImpact + ForgeVerify](docs/forgeai/verification.md) | Changed-file analysis and verification evidence |
| [ForgeRouter + ForgeBench](docs/forgeai/model-evaluation.md) | Routing policy, guarded execution and benchmark interpretation |
| [Developer setup](docs/forgeai/development.md) | Installation, commands and validation |

## Testing and CI

ForgeAI includes unit tests for the engineering modules and GitHub Actions workflows that perform automated checks.

~~~cmd
npm run forgeai:check

npm run forgegraph:test
npm run forgeimpact:test
npm run forgeverify:test

npm run forgerouter:test
npm run forgerouter:runtime-test

npm run forgebench:test
npm run forgebench:runner-test

npm run build
npm run typecheck
~~~

**Validation categories**

| Category | What it checks | What it does not establish |
| :-- | :-- | :-- |
| Repository identity | Metadata, docs, licensing links and expected assets | Runtime correctness |
| Graph tests | Parser records, local module resolution, caching and traversal | Complete multi-language semantic analysis |
| Impact tests | Change inputs, dependencies, warnings and path safety | Coverage of all runtime effects |
| Verify tests | Process outcomes, timeouts, skips and evidence aggregation | Correctness of untested requirements |
| Router tests | Candidate eligibility, ranking and consent behavior | Current external provider prices or live model quality |
| Benchmark tests | Observation consistency and runner safety controls | Actual comparative model performance |
| Build and typecheck | Workspace compilation and type validation | Functionality of every external integration |

CI status is specific to each commit. The badges at the top link to actual GitHub workflow results; consult their logs before declaring a check successful.

- [Foundation validation](https://github.com/pushkkal0201-bit/ForgeAI/actions/workflows/forgeai-foundation.yml)
- [Focused model and benchmark checks](https://github.com/pushkkal0201-bit/ForgeAI/actions/workflows/forgeai-p3-smoke.yml)
- [All workflow runs](https://github.com/pushkkal0201-bit/ForgeAI/actions)

---

## Questions and answers

<details>
<summary><b>Is ForgeAI more than a code-generation assistant?</b></summary>
<p>Yes. It combines an interactive coding runtime with standalone modules for source indexing, import-based change impact, trusted validation, provider recommendation and benchmark comparison. Those tools have distinct responsibilities and can be invoked separately.</p>
</details>

<details>
<summary><b>Does ForgeGraph read all programming languages?</b></summary>
<p>The dedicated ForgeGraph parser currently indexes supported JavaScript and TypeScript syntax and relative file imports. Broader code browsing by the agent is not the same as cross-language dependency graph support.</p>
</details>

<details>
<summary><b>Will ForgeAI automatically fix and verify every issue?</b></summary>
<p>No. The coding assistant can perform software tasks through its runtime, while the engineering utilities are explicit tools. ForgeVerify executes a declared manifest; it does not autonomously design all necessary tests or guarantee that a patch is correct.</p>
</details>

<details>
<summary><b>Can I keep my source code local?</b></summary>
<p>ForgeGraph and ForgeImpact perform local analysis. For interactive AI use, configure an appropriate local model or inspect the chosen provider. The router's default sensitive-code policy favors local candidates, but its model locality metadata must be checked against real provider configuration.</p>
</details>

<details>
<summary><b>Does the router change the model throughout a conversation?</b></summary>
<p>The router provides policy-based selection and an explicit launch bridge. It chooses a model when starting a configured session; it does not automatically switch models on every agent turn.</p>
</details>

<details>
<summary><b>Are the displayed benchmark results actual model measurements?</b></summary>
<p>No performance numbers are asserted by this README. Example datasets are synthetic and support testing the evaluator. Valid comparisons require independently reviewed evidence and matched experimental conditions.</p>
</details>

<details>
<summary><b>Is the Docker check runner a security sandbox for unknown software?</b></summary>
<p>Not in an absolute sense. It applies restrictions and avoids network-enabled container execution, but malicious code can still present risks. Run only trusted manifests on an appropriate machine.</p>
</details>

<details>
<summary><b>Why keep an explicit not-verifiable status?</b></summary>
<p>A missing result, skipped check, or process that failed to launch cannot demonstrate success. Distinguishing incomplete evidence prevents an attractive report from overstating what was tested.</p>
</details>

---

## Engineering reliability and measurement

ForgeAI's documented results are **evidence fields**, not marketing measurements. To evaluate a coding change responsibly:

1. Define the task and expected behavior.
2. Pin source revisions and dependencies.
3. Execute the same relevant checks across contenders.
4. Preserve failed, missing and skipped observations.
5. Record environment, timing and cost data when available.
6. Inspect reports and compare only what the data can support.

A test is a measurement of a particular behavior under particular conditions; it is not a complete formal proof. A dependency edge documents one relationship, not all possible runtime consequences. The platform makes these boundaries explicit so engineers can use AI assistance without losing accountability.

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
