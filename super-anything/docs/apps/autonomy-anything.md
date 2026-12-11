<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# autonomy-anything

**autonomy-loop** · 6 tools (6 unique) · skill `cap-autonomy-anything`

**Trigger:** "autonomy", "run the loop", "queue this and let it run", "work autonomously"

Queue goals and drive the superagent loop: stage work, arm submission deliberately, then tick or run the interval loop that turns goals into tickets.

> Not for: Normal task work (just do it); when superagent is paused; or when the bridge has no POST /work route.

## Start here

| tool | what it does |
|---|---|
| `autonomy_status` | One call: mode (observe/armed), queue counts, loop state, and the connected superagent bridge (paused, eval mode, ticket count) |
| `autonomy_config` | Read or change the loop gate |
| `autonomy_queue` | Manage the goal queue: add a goal, list goals, or clear finished ones |
| `autonomy_submit` | Submit one goal immediately as a superagent ticket |
| `autonomy_verify` | Record a verification result for a goal |
| `autonomy_loop` | Drive the queue: start/stop the interval loop, read its state, or tick it once |

## Recipes

### Run one goal through superagent

1. `autonomy_status` — bridge ok, paused, eval mode
1. `autonomy_queue` action=add to stage the goal
1. `autonomy_config` mode=armed only when you mean it
1. `autonomy_loop` action=tick — the loop submits up to max_in_flight
1. `autonomy_status` again; the ticket appears in superagent's panel

## Rules

- Observe by default. A direct submit needs mode=armed AND confirm=true; the loop only submits when armed.
- Arming is logged to state/arm-log.jsonl with actor, source and timestamp; only autonomy_config can arm.
- Hard caps: max_ticks (default 20) stops the loop; repeat_limit (default 5) halts on the same goal text repeating.
- A goal with requires_verification stays flagged in queue.unverified until autonomy_verify records passed=true.
- Each submitted goal becomes a superagent ticket whose worker runs danger-full-access as this user - arm deliberately.

## Gates

- Never arm without an explicit instruction from the person.
- A patch goal is not done until autonomy_verify passed=true.
- The loop halts at max_ticks or when one goal text repeats repeat_limit times.

## Wiring

- server prefix: `autonomy-anything.`
- docs: `/home/celos/super-anything/repos/autonomy-anything/README.md`
- discover: `codemode.search("autonomy-anything")` then `describe` then `execute`
- overlaps: `superagent`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
