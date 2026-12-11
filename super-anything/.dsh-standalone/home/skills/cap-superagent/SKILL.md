---
name: cap-superagent
description: 'Trigger: "superagent", "orchestrator status", "steer the loop". Inspect or steer the dsh-superagent loop: settings, tickets, evals, pause/requeue. Skip when: Ordinary task tool calls; it is the orchestrator, not a toolbox.'
---

# superagent — agent-orchestration

Inspect or steer the dsh-superagent loop: settings, tickets, evals, pause/requeue.

## Order of operations

1. `orchestrator_read` — read settings/state first
2. `orchestrator_route` — route work
3. tickets: retry / note / status; evals: orchestrator_eval

## Start here

| tool | what it does |
|---|---|
| `orchestrator_read` | Read one page of a resource the resource parameter lists, such as the ticket list or a ticket |
| `orchestrator_route` | Route candidates, one item each by the card's trigger_id, in one call: accept an explicit request as a new ticket, attach a trigger to an existing ticket, stop  |

## Gates

- Read before steering; the loop owns its state.

## Rules

- Do not use this app when: Ordinary task tool calls; it is the orchestrator, not a toolbox.
- 14 tools over a loopback bridge (127.0.0.1:9401); the bearer token lives in the manifest.
- This is the dsh-superagent-prototype repo's loop, not an upstream third-party app.

## Wiring

- upstream `superagent` — 15 tools, 15 unique names
- docs: `/home/celos/anything-suite/dsh-superagent-prototype/README.md`
- discover: `codemode.search("superagent")` -> `describe` -> `execute`
