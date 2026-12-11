# Capability coverage

Every repository in the source collection, with what happened to it and why. The rule is
simple: a repo becomes a capability only if it adds a callable surface this app does not
already have. Overlap is a reason to skip, not a reason to wire.

Generated from the 19 clones under the original scratch project; the app no longer reads them.

| repository | verdict | capability | note |
|---|---|---|---|
| rea | exposed | `rea` upstream | 274 tools, disassembly / call graphs / tracing |
| REA-ReverseEngineerAndroid | exposed | `rea-android` upstream | 117 tools, same catalogue scoped to Android |
| craft-anything | exposed | `craft-anything` upstream | 30 tools, evidence-driven rebuild discipline |
| rust-anything | exposed | `rust-anything` upstream | 25 tools, replay-verified TS→Rust porting |
| api-anything | exposed | `api-anything` upstream | 9 tools, learned typed site API calls |
| webcrawl-anything | exposed | `webcrawl` upstream | 10 tools, search / read / map / crawl |
| alterego | exposed | `alterego` upstream | 109 tools, real desktop control |
| Skarn | exposed | `skarn` upstream + binary | sandboxed shell + token compression |
| superagent | exposed | `superagent` upstream | orchestrator read/steer |
| parse-anything | exposed | `parse_document` wrapper | deterministic PDF/DOCX/PPTX/XLSX text |
| mcp-anything | exposed | `mcp_*` wrappers | generate / analyse / grade MCP servers |
| CLI-Anything | exposed | `cli_hub_*` wrappers | per-application CLI harnesses, installed on demand |
| Understand-Anything | exposed | `understand-anything` upstream | read-only knowledge-graph queries over the app's own `.ua` graph |
| anythingmcp | **skip** | — | a second MCP gateway: NestJS + Next + Postgres, mandatory JWT/encryption secrets. Its connector set overlaps api-anything, mcp-anything and webcrawl; the only unique value is prebuilt ERP/SOAP adapters (SAP, Odoo), worth nothing without such a target |
| RAG-Anything | **skip** | — | a Python library, not a tool. Core ingest/query needs an LLM + embedding backend and model downloads; its only keyless surface is PDF parsing, which `parse_document` already does |
| anything-cli | **skip** | — | unbuilt Rust CLI that turns REST APIs into commands — the same job `api-anything` already does better, as typed operations |
| deepseek-harness | not a capability | — | the host application itself |
| dsh-rust-anything | not a capability | — | DSH plugin library, no callable surface |
| migrate-anything | not a capability | — | skills and plugin payload only; nothing to invoke |

## Why skips are recorded

A skip is a decision with a reason, not an omission. Without this table the next person
re-audits all three, reaches the same conclusion, and pays for it twice. If a skip turns
out to be wrong — a real SAP target appears, or a local embedding model lands — the entry
above says exactly what would need to change.
