---
name: forgeai-graph
description: Use ForgeAI's local JavaScript/TypeScript code index to locate symbols and reverse import dependencies before making code changes.
---

# ForgeAI Graph Skill

This skill provides a local TS/JS symbol and import graph. It is distinct from the optional third-party CodeScope/codegraph skill.

When a user requests repository symbol locations, dependency analysis, or impact assessment, consider these commands from the ForgeAI project:

~~~sh
npm run forgegraph -- index .
npm run forgegraph -- search <symbol-name> .
npm run forgegraph -- impact <relative-path-to-file> .
npm run forgegraph -- stats . --json
~~~

Use another directory argument when indexing a different project. Obtain appropriate permission before installing dependencies or running commands.

Report file paths and parser-provided line numbers; inspect actual source files and tests before modifying anything. Import edges are not proof of behavioral impact. Do not claim support for semantic retrieval, Python, call graphs or non-relative dependencies. See `docs/forgeai/forgegraph.md` for details.
