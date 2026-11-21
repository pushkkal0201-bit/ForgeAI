# Upstream parity and regression tracking

**Upstream:** [Qwen Code](https://github.com/QwenLM/qwen-code) (`main`)  
**Reference commit:** `86d8ada7e1282a65f3a80c6ffbc5b383aa9aba75` (2026-11-21)  
**ForgeAI base before synchronization:** `28fcef38e4b40df126fa56757cfb57c5a7d50524`

## Scope of this synchronization

- Bring the unmodified upstream `packages/managed-agent-server` subtree to the reference commit, including persistence changes, workspace-CWD handling, and state-directory regression fixtures.
- Synchronize the corresponding upstream managed-agent design/configuration notes, release-retry scripts, workflow changes, and tests.
- Restore the upstream `.qwen/e2e-tests` and `.qwen/specs` trees. These are development/specification assets, **not** proof that all E2E tests have run.
- Preserve ForgeAI-specific modules (`ForgeGraph`, `ForgeImpact`, `ForgeVerify`, `ForgeRouter`, `ForgeBench`), branding and commands; do not replace the ForgeAI README, package manifests, CLI, or core agent source tree.
- Keep licensing and upstream provenance documented in [ATTRIBUTION.md](../../ATTRIBUTION.md).

## What parity means here

The structural guard `node --test scripts/forgeai-upstream-parity.test.mjs`
checks that the upstream package layout, key agent subsystems, developer test
assets and ForgeAI modules coexist. It **does not** assert model-level accuracy,
desktop/mobile build compatibility, full runtime feature equivalence,
performance parity, or passing external-provider E2E suites.

The normal [ForgeAI Foundation](../../.github/workflows/forgeai-foundation.yml)
workflow tests the ForgeAI utilities and builds/typechecks the workspace.
The existing Qwen E2E workflows have historically reported failures; check
their current results and diagnostic logs before claiming runtime parity.

## Safe local verification

```bash
node --test scripts/forgeai-upstream-parity.test.mjs
npm run forgeai:check
corepack pnpm install --frozen-lockfile
npm run forgegraph:test
npm run forgeimpact:test
npm run forgeverify:test
npm run forgerouter:test
npm run forgebench:test
npm run build
npm run typecheck
```

Follow with provider-dependent and platform-dependent smoke tests using
appropriate credentials and supported machines. Review upstream changes
before merging; use a branch/PR and preserve ForgeAI-specific modifications.
