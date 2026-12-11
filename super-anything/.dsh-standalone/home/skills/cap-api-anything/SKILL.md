---
name: cap-api-anything
description: 'Trigger: "api anything", "call this site''s api", "learn this site''s api". Learn a website''s read operations from captured browser traffic, then call them as typed operations. Skip when: A one-off page fetch (webcrawl), or an API whose schema you already have.'
---

# api-anything — api-learning

Learn a website's read operations from captured browser traffic, then call them as typed operations.

## Order of operations

1. `find_sites` — locate a known site adapter, else list_sites
2. `list_operations` — see the typed read operations
3. `call_operation` — invoke one operation
4. `get_job` — poll long calls
5. `get_result` — fetch the finished result

## Start here

| tool | what it does |
|---|---|
| `list_sites` | List the websites api-anything can call, with how many operations each has. |
| `find_sites` | Find websites someone already turned into operations: the shared registry and this machine's sites, best match first |
| `list_operations` | List a site's operations, each with a JSON Schema of its args (inputSchema), output cardinality and field type hints (unknown when not recorded), links to other |
| `call_operation` | Call a site's read operation |
| `get_result` | Read or reshape a kept extracted answer locally, without requesting the site |

## Gates

- Read operations only; no credential handling.
- Long calls return a job - poll, do not retry blindly.

## Rules

- Do not use this app when: A one-off page fetch (webcrawl), or an API whose schema you already have.
- 9 tools; site discovery and capture setup happen outside the MCP surface.
- Long calls return a job: poll get_job / get_result.

## Wiring

- upstream `api-anything` — 9 tools, 9 unique names
- docs: `/home/celos/anything-suite/api-anything/README.md`
- discover: `codemode.search("api-anything")` -> `describe` -> `execute`
