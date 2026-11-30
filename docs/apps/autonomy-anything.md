<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# autonomy-anything

**autonomy-loop** · 5 tools (5 unique) · skill `cap-autonomy-anything`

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
- Each submitted goal becomes a superagent ticket whose worker runs danger-full-access as this user - arm deliberately.
- Requires the bridge /work patch applied and the profile restarted; until then submit returns the fix message.
- max_in_flight defaults to 1; keep it there until a full ticket round-trip is verified.

## Gates

- Never arm without an explicit instruction from the person.
- Keep max_in_flight at 1 until one full ticket round-trip is verified.
- A failed submit stays failed in the queue; fix the bridge route, then queue it again.

## Wiring

- server prefix: `autonomy-anything.`
- docs: `/home/celos/super-anything/repos/autonomy-anything/README.md`
- discover: `codemode.search("autonomy-anything")` then `describe` then `execute`
- overlaps: `superagent`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
