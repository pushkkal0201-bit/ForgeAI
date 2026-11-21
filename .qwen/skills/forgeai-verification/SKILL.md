---
name: forgeai-verification
description: Use ForgeImpact and ForgeVerify to inspect changed files, identify possible downstream importers, and report evidence-backed checks for code changes.
---

# ForgeAI Verification Skill

Run ForgeImpact before proposing a wide change, and ForgeVerify only after the developer has reviewed and authorized the check manifest.

~~~sh
npm run forgeimpact -- --base HEAD --json
npm run forgeimpact -- --files src/example.ts
npm run forgeverify -- docs/forgeai/checks.example.json
~~~

Review potential import dependents and related tests, then inspect the actual source and relevant tests. Import edges do not prove runtime impact.

ForgeVerify executes developer-configured programs with the current user's privileges and **no shell**, but it is not sandboxed. Treat unknown manifests as untrusted; do not run them automatically. Do not claim a requirement passed unless its linked checks genuinely exited successfully. Explicit skips and missing evidence must remain visible.

See docs/forgeai/verification.md for status semantics, limitations and security considerations.
