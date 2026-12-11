<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# api-anything

**api-learning** · 9 tools (9 unique) · skill `cap-api-anything`

**Trigger:** "api anything", "call this site's api", "learn this site's api"

Learn a website's read operations from captured browser traffic, then call them as typed operations.

> Not for: A one-off page fetch (webcrawl), or an API whose schema you already have.

## Start here

| tool | what it does |
|---|---|
| `list_sites` | List the websites api-anything can call, with how many operations each has. |
| `find_sites` | Find websites someone already turned into operations: the shared registry and this machine's sites, best match first |
| `list_operations` | List a site's operations, each with a JSON Schema of its args (inputSchema), output cardinality and field type hints (unknown when not recorded), links to other |
| `call_operation` | Call a site's read operation |
| `get_result` | Read or reshape a kept extracted answer locally, without requesting the site |

## Rules

- 9 tools; site discovery and capture setup happen outside the MCP surface.
- Long calls return a job: poll get_job / get_result.

## Gates

- Read operations only; no credential handling.
- Long calls return a job - poll, do not retry blindly.

## Wiring

- server prefix: `api-anything.`
- docs: `/home/celos/anything-suite/api-anything/README.md`
- discover: `codemode.search("api-anything")` then `describe` then `execute`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
