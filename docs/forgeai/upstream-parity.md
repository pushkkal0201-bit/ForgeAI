# Qwen Code source compatibility

ForgeAI maintains a derivative of [Qwen Code](https://github.com/QwenLM/qwen-code). This record documents a reproducible source-compatibility checkpoint; it is **not** a claim that every integration is enabled or that all runtime behavior is identical.

## Pinned reference

- Upstream: `QwenLM/qwen-code` on `main`
- Audited commit: `86d8ada7e1282a65f3a80c6ffbc5b383aa9aba75` (November 21, 2026)
- Scope: all 15,613 tracked original files (including all 23 package directories) at the pinned commit
- ForgeAI-specific additions remain separate in `packages/core/forgegraph`, `forgeimpact`, `forgeverify`, `forgerouter`, and `forgebench`.

## Intentional differences

Eight upstream files are explicitly allowed to differ because ForgeAI supplies project identity, documentation, ignore rules and associated CLI tests:

- `.gitignore`
- `README.md`
- `package.json`
- `packages/cli/package.json`
- `packages/cli/src/ui/components/AppHeader.test.tsx`
- `packages/cli/src/ui/components/AsciiArt.ts`
- `packages/cli/src/ui/components/Header.test.tsx`
- `packages/cli/src/ui/components/Header.tsx`

The `qwen` command entrypoint is intentionally retained alongside the `forgeai` alias. Untracked or intentionally added ForgeAI module files are allowed; missing original source files, unexpected modifications or incorrect upstream Git executable modes are not.

## Synced source and fixtures

The compatibility branch incorporates the four upstream commits ending at the reference snapshot, including managed-agent state-directory fixes, a persistence-identity refactor with its tests, and release-retry verification. It also restores the upstream `.qwen/e2e-tests` scenarios, the `.qwen/specs` reference, missing runtime-local tests, and the managed-agent service-user settings accessor.

## Validation

From the repository root:

```sh
node --test scripts/forgeai-upstream-parity.test.mjs
node scripts/check-upstream-source-parity.mjs
npm run forgeai:check
npm run forgegraph:test
npm run forgeimpact:test
npm run forgeverify:test
npm run forgerouter:test
npm run forgebench:test
```

The complete 15,613-file online source comparison uses the public GitHub API, optionally authenticated with `GITHUB_TOKEN`. The GitHub Actions workflow `forgeai-upstream-compatibility.yml` performs both offline entrypoint checks and pinned source-blob comparisons on pull requests.

**Source parity is not runtime parity.** Full behavior still depends on provider credentials, permissions, configured experimental features, external services, desktop/browser environment, OS, and passing CLI, Java, SDK, integration, security and packaging tests. A green static source audit must not be reported as end-to-end functionality verified.

## Future upstream updates

1. Pin a new upstream Git commit and inspect its changed files and licensing requirements.
2. Port upstream changes without replacing ForgeAI's five utility modules or intentional CLI identity.
3. Update the source audit's snapshot SHA and allowlist only after reviewing any intentional differences.
4. Run the source audit, ForgeAI tests, relevant upstream regression suites and the release validation before merging.

Upstream copyright and attribution are documented in [`ATTRIBUTION.md`](../../ATTRIBUTION.md).
