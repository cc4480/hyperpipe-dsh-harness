---
name: cap-autonomy-anything
description: 'Trigger: "autonomy", "run the loop", "queue this and let it run", "work autonomously". Queue goals and drive the superagent loop: stage work, arm submission deliberately, then tick or run the interval loop that turns goals into tickets. Skip when: Normal task work (just do it); when superagent is paused; or when the bridge has no POST /work route.'
---

# autonomy-anything — autonomy-loop

Queue goals and drive the superagent loop: stage work, arm submission deliberately, then tick or run the interval loop that turns goals into tickets.

## Order of operations

1. `autonomy_status` — confirm bridge ok, paused, eval mode, ticket count and queue
2. `autonomy_queue` — stage goals with action=add; adding never submits
3. `autonomy_config` — set mode=armed only on an explicit human decision
4. `autonomy_loop` — tick once, or start the interval loop; it submits up to max_in_flight
5. `autonomy_status` — watch queue counts and loop.last_error; stop the loop when done

## Start here

| tool | what it does |
|---|---|
| `autonomy_status` | One call: mode (observe/armed), queue counts, loop state, and the connected superagent bridge (paused, eval mode, ticket count) |
| `autonomy_config` | Read or change the loop gate |
| `autonomy_queue` | Manage the goal queue: add a goal, list goals, or clear finished ones |
| `autonomy_submit` | Submit one goal immediately as a superagent ticket |
| `autonomy_loop` | Drive the queue: start/stop the interval loop, read its state, or tick it once |

## Gates

- Never arm without an explicit instruction from the person.
- Keep max_in_flight at 1 until one full ticket round-trip is verified.
- A failed submit stays failed in the queue; fix the bridge route, then queue it again.

## Rules

- Do not use this app when: Normal task work (just do it); when superagent is paused; or when the bridge has no POST /work route.
- Observe by default. A direct submit needs mode=armed AND confirm=true; the loop only submits when armed.
- Each submitted goal becomes a superagent ticket whose worker runs danger-full-access as this user - arm deliberately.
- Requires the bridge /work patch applied and the profile restarted; until then submit returns the fix message.
- max_in_flight defaults to 1; keep it there until a full ticket round-trip is verified.

## Wiring

- upstream `autonomy-anything` — 5 tools, 5 unique names
- docs: `/home/celos/super-anything/repos/autonomy-anything/README.md`
- discover: `codemode.search("autonomy-anything")` -> `describe` -> `execute`
- overlaps: `superagent` — same or overlapping tool names; choose by server prefix
