---
name: cap-autonomy-anything
description: 'Trigger: "autonomy", "run the loop", "queue this and let it run", "work autonomously". Queue goals and drive the superagent loop: stage work, arm submission deliberately, then tick or run the interval loop that turns goals into tickets. Skip when: Normal task work (just do it); when superagent is paused; or when the bridge has no POST /work route.'
---

# autonomy-anything — autonomy-loop

Queue goals and drive the superagent loop: stage work, arm submission deliberately, then tick or run the interval loop that turns goals into tickets.

## Order of operations

1. `autonomy_status` — confirm bridge ok, paused, eval mode, queue counts and loop caps
2. `autonomy_queue` — stage goals; set requires_verification for any patch
3. `autonomy_config` — set mode=armed only on an explicit human decision (logged)
4. `autonomy_loop` — tick once or start; it stops at max_ticks or on a repeated action
5. `autonomy_verify` — record the check and its result before treating a patch goal as done

## Start here

| tool | what it does |
|---|---|
| `autonomy_status` | One call: mode (observe/armed), queue counts, loop state, and the connected superagent bridge (paused, eval mode, ticket count) |
| `autonomy_config` | Read or change the loop gate |
| `autonomy_queue` | Manage the goal queue: add a goal, list goals, or clear finished ones |
| `autonomy_submit` | Submit one goal immediately as a superagent ticket |
| `autonomy_verify` | Record a verification result for a goal |
| `autonomy_loop` | Drive the queue: start/stop the interval loop, read its state, or tick it once |

## Gates

- Never arm without an explicit instruction from the person.
- A patch goal is not done until autonomy_verify passed=true.
- The loop halts at max_ticks or when one goal text repeats repeat_limit times.

## Rules

- Do not use this app when: Normal task work (just do it); when superagent is paused; or when the bridge has no POST /work route.
- Observe by default. A direct submit needs mode=armed AND confirm=true; the loop only submits when armed.
- Arming is logged to state/arm-log.jsonl with actor, source and timestamp; only autonomy_config can arm.
- Hard caps: max_ticks (default 20) stops the loop; repeat_limit (default 5) halts on the same goal text repeating.
- A goal with requires_verification stays flagged in queue.unverified until autonomy_verify records passed=true.
- Each submitted goal becomes a superagent ticket whose worker runs danger-full-access as this user - arm deliberately.

## Wiring

- upstream `autonomy-anything` — 6 tools, 6 unique names
- docs: `/home/celos/super-anything/repos/autonomy-anything/README.md`
- discover: `codemode.search("autonomy-anything")` -> `describe` -> `execute`
- overlaps: `superagent` — same or overlapping tool names; choose by server prefix
