<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# superagent

**agent-orchestration** · 14 tools (14 unique) · skill `cap-superagent`

**Trigger:** "superagent", "orchestrator status", "steer the loop"

Inspect or steer the dsh-superagent loop: settings, tickets, evals, pause/requeue.

> Not for: Ordinary task tool calls; it is the orchestrator, not a toolbox.

## Start here

| tool | what it does |
|---|---|
| `orchestrator_read` | Read one page of a resource the resource parameter lists, such as the ticket list or a ticket |
| `orchestrator_route` | Route candidates, one item each by the card's trigger_id, in one call: accept an explicit request as a new ticket, attach a trigger to an existing ticket, stop  |

## Rules

- 14 tools over a loopback bridge (127.0.0.1:9401); the bearer token lives in the manifest.
- This is the dsh-superagent-prototype repo's loop, not an upstream third-party app.

## Gates

- Read before steering; the loop owns its state.

## Wiring

- server prefix: `superagent.`
- docs: `/home/celos/anything-suite/dsh-superagent-prototype/README.md`
- discover: `codemode.search("superagent")` then `describe` then `execute`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
