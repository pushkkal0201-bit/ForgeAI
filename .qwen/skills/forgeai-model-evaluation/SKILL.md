---
name: forgeai-model-evaluation
description: Analyze model routing choices with ForgeRouter and evaluate recorded paired task results using ForgeBench without invoking providers or inventing benchmark scores.
---

# ForgeAI Model Evaluation Skill

Use ForgeRouter when a developer wants a policy-compliant local recommendation from an explicit task and model configuration.

~~~sh
npm run forgerouter -- docs/forgeai/router.example.json --json
~~~

Use ForgeBench to summarize previously collected baseline and candidate results on the same pinned tasks.

~~~sh
npm run forgebench -- docs/forgeai/bench.example.json --json --require-complete
~~~

These examples are synthetic fixtures and are not measurements of real provider performance. Routing is advisory and invokes no API. Benchmark analysis does not run model jobs or authenticate evidence references.

Never invent performance data, claim provider pricing is current without verification, or send sensitive code to an external provider without explicit user approval. A recommended remote model with sensitive code still requires separate approval before runtime use.

For evaluation interpretation and known limitations, read docs/forgeai/model-evaluation.md.
