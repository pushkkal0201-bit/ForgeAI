# ForgeRouter + ForgeBench — P3 Engineering Guide

ForgeAI P3 introduces two original, local utilities: an offline policy-based model recommender and an offline evaluator of recorded engineering check results. These are **developer-invoked tools**; neither is yet connected to the live agent runtime.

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

Privacy defaults to local-only for internal/confidential tasks. When allowRemoteForSensitive is explicitly enabled, a remote model may be recommended, but the decision includes requiresApproval: true. An external request requires a separate explicit approval and runtime controls; this tool has no mechanism to send data.

When a task constrains cost or latency, a model lacking the needed estimate is ineligible. Missing quality is not imputed as positive evidence; if requireQualityEvidence is enabled, it is a hard exclusion.

The score is a transparent weighted function of task evidence, cost and latency penalties. **No score is a guarantee of quality, response time or billing.** In particular, user-entered model price metadata must be updated as real prices change. Eligible candidates, excluded models and reasons are returned in JSON mode.

## ForgeBench

ForgeBench compares recorded observations for a baseline and candidate on the **same declared tasks**. It does not create worktrees, execute tests, call agents, reproduce issues or validate provenance. No results are claimed without supplied observations.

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

## Limitations and safety

- Model routing is advisory; there is no live inference routing, budget enforcement against real API bills, or remote execution.
- Benchmarking is offline aggregation, not an end-to-end coding-agent task runner.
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
