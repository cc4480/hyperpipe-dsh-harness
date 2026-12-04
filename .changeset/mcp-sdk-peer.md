---
"@openuidev/lang-core": minor
"@openuidev/react-lang": minor
"@openuidev/server": minor
---

The optional `@modelcontextprotocol/sdk` peer range is now `>=1.32.0 <2` (was `>=1.0.0`), because earlier SDK releases carry known advisories (GHSA-f897-62hf-6gxq, GHSA-6qxp-vccf-f47h, GHSA-22jm-h49p-29qw, GHSA-46jr-4wx8-v453). If you use MCP-backed queries or pass `mcp` servers to the interpreter, upgrade the SDK to 1.32 or later.
