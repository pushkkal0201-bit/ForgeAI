# ForgeRouter + ForgeBench — P3 Engineering Guide

ForgeAI P3 includes offline model recommendation and benchmark aggregation, plus an opt-in launcher for the existing coding runtime and a Docker-based check runner for pinned Git revisions. All execution remains explicitly developer-invoked; automatic per-turn routing and autonomous coding-agent benchmarks are not implemented.

## ForgeRouter

ForgeRouter recommends among caller-defined models using explicit task requirements and policies. It does not access provider APIs, invoke LLMs, inspect credentials or send code over a network.

### Commands (Windows CMD)

~~~cmd
cd /d D:\Projects\ForgeAI
git pull origin main
npm run forgerouter -- docs/forgeai/router.example.json
npm run forgerouter -- docs/forgeai/router.example.json --json
npm run forgerouter:test
~~~

### Input contract

- version: 1
- task: id, kind, sensitivity (public, internal, confidential), estimatedInputTokens, estimatedOutputTokens, requiredCapabilities and optional maxCostUsd/maxLatencyMs.
- models: unique id, provider, locality (local or remote), contextTokens, capabilities; optional input/output prices per million tokens, estimatedLatencyMs and task-specific quality evidence.
- policy: allowedProviders, blockedProviders, allowRemoteForSensitive, requireQualityEvidence and quality/cost/latency weights.

A quality entry contains successRate (0-1), samples (positive integer), and an evidence string. The runner does not authenticate the claimed quality measurements. The demo values are **synthetic** and must not be represented as a provider benchmark.

Privacy defaults to local-only for internal/confidential tasks. When allowRemoteForSensitive is explicitly enabled, a remote model may be recommended, but the decision includes requiresApproval: true. The standalone selector sends no data. The separate opt-in launch bridge requires explicit approval before starting a remote model via the existing runtime.

When a task constrains cost or latency, a model lacking the needed estimate is ineligible. Missing quality is not imputed as positive evidence; if requireQualityEvidence is enabled, it is a hard exclusion.

The score is a transparent weighted function of task evidence, cost and latency penalties. **No score is a guarantee of quality, response time or billing.** In particular, user-entered model price metadata must be updated as real prices change. Eligible candidates, excluded models and reasons are returned in JSON mode.

## ForgeBench

ForgeBench's offline comparator analyzes recorded observations for a baseline and candidate on the **same declared tasks**. The separate opt-in Docker runner can execute check commands in temporary pinned worktrees, but neither component runs autonomous coding agents or independently authenticates external evidence. No results are claimed without supplied observations.

### Commands

~~~cmd
npm run forgebench -- docs/forgeai/bench.example.json
npm run forgebench -- docs/forgeai/bench.example.json --json
npm run forgebench -- docs/forgeai/bench.example.json --json --require-complete
npm run forgebench:test
~~~

### Input contract

- version: 1, suite name, datasetRef and explicit synthetic boolean.
- baseline and candidate: distinct contender identifiers.
- tasks: unique task IDs, repository identifiers and immutable Git revision hashes.
- runs: optional paired observations per task/contender; each with evidenceRef, acceptance/regression checks (name, kind, actual exitCode or null) and optional numeric durationMs/costUsd/token counts.

Each task appears in the denominator, including unrun tasks. A run passes only when it has at least one acceptance and regression check and all recorded exit codes are zero. A nonzero exit code is a failure; null exit codes or missing check categories produce not_verifiable. Missing observations produce not_run. Missing check evidence blocks a matched-task comparison.

The report includes completed/verified task counts, completion rates, failed regression checks, total cost and average durations where complete measurements exist. It also produces a SHA-256 fingerprint over the exact JSON dataset.

A synthetic dataset **cannot** be used to claim real-world gains. A non-synthetic dataset is merely a declaration: evidenceRef values must be independently inspected and experimental conditions matched before interpreting results. The evaluator does not validate them.

The --require-complete flag returns nonzero if the baseline/candidate pair is missing verifiable task outcomes; otherwise processing a valid but unsuccessful dataset is not a tool error.

## Guarded live coding session launch

ForgeRouter now exposes an **opt-in bridge to the existing ForgeAI CLI**, not an independent model API client. It preserves the CLI's authentication and tool-approval behavior. Default execution is a preview.

~~~cmd
npm run forgerouter:launch -- --config docs/forgeai/router.example.json
npm run forgerouter:launch -- --config my-models.json --cwd D:\Projects\MyApp --execute
npm run forgerouter:launch -- --config my-models.json --cwd D:\Projects\MyApp --execute --allow-remote
~~~

Remote providers require explicit `--allow-remote` consent, even for public prompts. For internal/confidential code, the routing policy must additionally permit a remote candidate, and the caller must also provide `--allow-sensitive-remote`. These flags cannot bypass the existing agent's authentication and tool permission checks.

The model ID must match a model configured in the underlying CLI; the demo fixture contains placeholder model IDs that are not automatically installed. Configurations label models as local or remote using developer-provided metadata: **verify that metadata** because ForgeRouter does not independently audit where a provider processes code.

An optional `--prompt-file` uses stdin and forces plan-only tool mode for a one-shot request; interactive sessions retain the default confirmation mode. Neither mode bypasses the existing runtime's permissions. The bridge currently selects a model at session start, rather than switching the model automatically each turn.

## Reproducible pinned-revision check runner

The opt-in `forgebench:run` tool uses Git worktrees and an existing local Docker image pinned by SHA-256 digest. This runner checks **already-existing** baseline and candidate commits and collects actual subprocess exit codes and bounded logs. It **does not generate patches or run autonomous coding agents**.

~~~cmd
npm run forgebench:run -- docs/forgeai/bench-run.example.json
npm run forgebench:run -- my-run-plan.json --execute
~~~

The provided example manifest is preview-only: the fake commit SHAs and fake image digest must be replaced with real pinned inputs before execution. A real run requires local Docker and a preloaded digest-pinned image. The runner will not pull an image. It checks that both variants descend from the declared base commit, runs identical acceptance/regression checks against temporary worktrees, and writes `.forgeai/bench-runs-<id>.json` evidence.

Docker runs use no network, a read-only container root, dropped Linux capabilities, a nonroot user and resource limits. The temporary worktree bind mount is writable to support tests. **Containers are not a guarantee against malicious code**; use trusted checks and review the manifest before running. The runner verifies that the active Docker endpoint is a local Unix socket or Windows named pipe, including local Docker Desktop contexts.

The evidence files may contain confidential test logs. They remain local and gitignored; inspect them before sharing. The offline comparator cannot authenticate arbitrary supplied reports, so it never automatically authorizes a model-superiority claim.

## Limitations and safety

- Offline routing is advisory; the opt-in launch bridge can run an existing configured model. In-session adaptive routing and enforceable provider billing limits are not available.
- Recorded evaluation is offline aggregation; the Docker runner collects check evidence on pinned existing revisions but does not execute autonomous coding agents.
- Quality entries, prices, latency and evidence references are user supplied; they are not remotely verified.
- Example inputs are synthetic and not connected to any actual model or benchmark provider.
- Do not ingest private repository text, API keys or sensitive evidence in public JSON fixtures.
- A proper future benchmark runner must isolate tasks, pin environments, save full test evidence, enforce budgets, and use unbiased paired task selection.

## Source and next engineering targets

- packages/core/forgerouter — policy evaluation, ranking, CLI and tests
- packages/core/forgebench — paired outcome aggregation, CLI and tests
- docs/forgeai/router.example.json — synthetic model metadata
- docs/forgeai/bench.example.json — synthetic matched-task observations

Future work: instrument real model invocations, collect trustworthy outcome metrics, implement sandboxed task execution, and then optionally calibrate ForgeRouter on properly collected ForgeBench measurements.
