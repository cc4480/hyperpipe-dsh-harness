<p align="center"><img src="../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# Autonomy

Two pieces: **superagent** runs the tickets, **autonomy-anything** feeds them.

## What superagent does

A DeepSeek Harness bundle that turns authorized requests into Tickets, runs each in
its own DSH session and directory, and reports back — with a panel showing what needs
a person. In this install: 14 `orchestrator_*` tools over a loopback bridge, GitHub
source disabled, eval mode `observe`, zero tickets.

## What autonomy-anything adds

Superagent's tools can route work but nothing can create a trigger. Autonomy-anything
is the intake: a goal queue, an observe/armed gate, and an interval loop.

| tool | role |
|---|---|
| `autonomy_status` | mode, queue, loop, bridge health |
| `autonomy_queue` | stage goals (never submits) |
| `autonomy_config` | `observe` or `armed`, max in flight, interval |
| `autonomy_submit` | one goal, armed + `confirm:true` |
| `autonomy_loop` | start / stop / tick |

## The loop

```
goal → queue → arm → tick → POST /work → ticket → worker session → report
```

A tick submits only when armed and below `max_in_flight` (default 1). Every submitted
goal is recorded in the queue as `submitted` with its ticket id.

## Activation

Two files, one restart:

1. `repos/autonomy-anything/patch/0001-bridge-work-route.patch` — adds `POST /work`
   to superagent's bridge (bearer token, loopback only).
2. `patch/worker-codemode.yml` — mounts the codemode gateway in the worker preset so
   workers see all 642 tools.

`patch/apply.sh` applies both with backups and rebuilds. The running process keeps its
old code until restarted.

## Safety

- Observe by default; direct submit needs `armed + confirm:true`.
- Workers run `danger-full-access` as you — arm deliberately, keep one in flight.
- No internet triggers: the GitHub source is disabled, so autonomy here is goal-driven.
- The bridge token is a privilege: it can drive the orchestrator.

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
