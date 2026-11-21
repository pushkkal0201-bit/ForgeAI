# ForgeImpact and ForgeVerify

Two developer-invoked tools extend the local ForgeGraph foundation. These modules do not claim to prove a complete application correct or to replace human code review.

## ForgeImpact

Find possible downstream consumers of changed TypeScript/JavaScript files using ForgeGraph's relative-import dependency graph.

~~~cmd
npm run forgeimpact -- --base HEAD
npm run forgeimpact -- --files src/server.ts src/api.ts
npm run forgeimpact -- --base HEAD~1 --json
~~~

The default compares tracked staged/unstaged work against HEAD using Git without running a shell. Untracked files do not appear in this diff. Explicit --files accepts paths relative to the selected repository root.

Output includes:

- Changed files, indexed and unindexed changes
- Potential dependent files with shortest import depth and originating changed file
- A list of related tests found in the indexed dependency graph
- Warnings for unresolved imports and unindexed input
- A caveat that imports do not establish runtime effects

The graph is refreshed locally before analysis. Test selection is advisory, not complete; dynamic runtime behavior, tsconfig aliases and non-relative imports remain outside this initial scope.

## ForgeVerify

ForgeVerify executes explicitly declared subprocess checks using Node.js spawn with shell disabled, records their exit codes and bounded output, and maps check statuses to declared requirements.

Run the included example manifest after installing dependencies:

~~~cmd
npm run forgeverify -- docs/forgeai/checks.example.json
npm run forgeverify -- docs/forgeai/checks.example.json --json --no-save
npm run forgeverify:test
~~~

### Manifest format

~~~json
{
  "version": 1,
  "checks": [
    {
      "id": "unit",
      "command": "node",
      "args": ["--test", "packages/core/forgeimpact/index.test.mjs"],
      "timeoutMs": 120000
    },
    {
      "id": "integration",
      "skip": true,
      "reason": "External service unavailable"
    }
  ],
  "requirements": [
    {
      "id": "R1",
      "description": "Impact analysis passes unit tests",
      "checks": ["unit"]
    },
    {
      "id": "R2",
      "description": "Integration coverage is demonstrated",
      "checks": ["integration"]
    }
  ]
}
~~~

Each command runs sequentially under the existing user account; no shell interpretation is used. Command and argument arrays must be supplied by a trusted author. The optional cwd is constrained to the selected root directory after resolving symlinks, but the process itself is **not sandboxed** and has the user's OS permissions.

The final report distinguishes:

| Status | Meaning |
| --- | --- |
| passed | Check exited zero; all linked check results passed |
| failed | Command exited nonzero or timed out |
| not_run | Check was explicitly skipped |
| not_verifiable | Command could not start, cwd was invalid, or a requirement lacks evidence |

ForgeVerify returns a nonzero CLI exit code unless the overall report is passed. If any check fails, even one not linked to a requirement, overall verification cannot pass.

By default, the report is stored in the gitignored .forgeai/verification-latest.json file; use --no-save to omit it. Each stream is capped at 64 KiB to bound stored output. The report includes command, arguments, exit status, timestamps, duration, stdout/stderr excerpts and requirement links.

**Important security note:** The process is not a sandbox, and logs may contain private data or credentials. Inspect manifests before execution and reports before sharing, publishing or committing. The tool does not provide secret scrubbing or malicious command prevention.

### Limitations

- No automatic LLM agent invocation or application-specific test discovery
- No authoritative coverage claim beyond explicitly configured checks
- No secure sandbox for executing untrusted projects
- No signed attestation, automatic repair or rollback
- No line-level semantic impact analysis
- No automatic mapping of ForgeImpact recommendations into a verification manifest

These are separate next steps. All original runtime permission rules must remain enforced when these modules are integrated into agent workflows.
