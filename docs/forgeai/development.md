# ForgeAI Development and Validation

## Windows CMD

~~~cmd
cd /d D:\Projects\ForgeAI
git pull origin main
node --version
corepack enable
corepack pnpm install --frozen-lockfile
~~~

Node.js 22+ is required. The repository pins a pnpm version in package.json.

## Validation

~~~cmd
npm run forgeai:check
npm run forgegraph:test
npm run forgeimpact:test
npm run forgeverify:test
npm run forgerouter:test
npm run forgebench:test
npm run forgerouter:runtime-test
npm run forgebench:runner-test
npm run p3:smoke
npm run build
npm run typecheck
cd packages\cli
npx vitest run src/ui/components/Header.test.tsx src/ui/components/AppHeader.test.tsx
cd ..\..
npm test
~~~

The identity check only verifies project consistency, not application functionality. Build, typecheck and full tests are separate quality gates.

## Start

~~~cmd
npm run forgeai
~~~

For source development:

~~~cmd
npm run forgeai:dev
~~~

## ForgeGraph CLI

~~~cmd
npm run forgegraph -- index .
npm run forgegraph -- search buildGraph .
npm run forgegraph -- impact packages/core/forgegraph/index.mjs .
npm run forgegraph -- stats . --json
~~~

The local index is cached in `.forgeai/graph.json` and excluded from Git. See [ForgeGraph](forgegraph.md) for limitations.

## ForgeImpact and ForgeVerify

~~~cmd
npm run forgeimpact -- --base HEAD
npm run forgeimpact -- --files packages/core/forgegraph/index.mjs --json
npm run forgeverify -- docs/forgeai/checks.example.json
~~~

See the [verification guide](verification.md) for the checked-manifest format, evidence statuses, report storage and security considerations. Only run manifests you trust.

## ForgeRouter and ForgeBench

~~~cmd
npm run forgerouter -- docs/forgeai/router.example.json
npm run forgerouter -- docs/forgeai/router.example.json --json
npm run forgebench -- docs/forgeai/bench.example.json
npm run forgebench -- docs/forgeai/bench.example.json --json --require-complete
~~~

Both commands are offline and do not execute a model. The demo figures are **synthetic**, not validated performance. See the [P3 guide](model-evaluation.md) for required evaluation provenance and routing policy safeguards.

## P3 optional execution (preview first)

~~~cmd
npm run forgerouter:launch -- --config docs/forgeai/router.example.json
npm run forgerouter:launch -- --config my-models.json --execute
npm run forgebench:run -- docs/forgeai/bench-run.example.json
npm run forgebench:run -- my-run-plan.json --execute
~~~

The first invocation of each command is only a preview. See [P3 model evaluation](model-evaluation.md) before providing execution or remote-provider consent. Docker and a locally available pinned image are required for check execution.

## GitHub Actions

The workflow in .github/workflows/forgeai-foundation.yml performs foundation identity checks, dependency installation, build, typecheck and targeted CLI tests. Check its real conclusion in the Actions tab; a committed workflow does not imply a green run.

**Inherited workflows:** the source repository contains many original release, scheduled, bot and infrastructure workflows. Review their triggers and permissions before enabling them for the independent ForgeAI repository. Some rely on upstream-only secrets and infrastructure.

## Compatibility and provenance

Internal package names currently keep @qwen-code/* identifiers for backwards compatibility. The qwen executable alias also remains. Preserve LICENSE and ATTRIBUTION.md, and retain file-level original copyright notices.
