---
name: agent-protocol
description: Normative operating protocol for self-aware, self-healing, self-improving agents in this DSH home. Load before changing an agent environment, writing checks, running repairs, or claiming a system is healthy. Defines the required artifacts, the loop cadence, conformance levels, and the rules that do not bend.
---

# Agent operating protocol v1

Normative for every agent in this DSH home. If a rule here conflicts with a
local habit, this file wins. If it conflicts with the operator's instruction,
the operator wins — and the conflict is journaled.

The protocol exists because of a specific failure: an agent reported "all layers
green" from a check that computed a heartbeat age but never compared it to
anything. Every rule below traces back to a failure like that.

## 1. The three properties, defined so they can be tested

**Self-aware** — the agent can answer "what is my state?" without asking a human,
and every check it uses *can fail*. A check that cannot fail is decoration and
must be rewritten or deleted. Test: for each check, name the expected value and
the observed value, and show a case where they differ.

**Self-healing** — the agent can turn a detected fault into an outcome: a safe
repair, or an escalation with evidence. Healing is bounded (fixed attempt count),
journaled, and never interrupts a live session to prove it worked. Test: inject a
known fault, observe repair or escalation, confirm the journal records which.

**Self-improving** — the agent's knowledge is falsifiable and its incidents are
not forgotten. Facts carry the command that verifies them. A failure class seen
twice becomes a permanent guard. Test: every fact in the knowledge file has a
verify command; every recurring failure names the guard that now catches it.

## 2. Required artifacts

| Artifact | Requirement | Fails conformance when |
|---|---|---|
| State report | machine-readable, with a timestamp | absent, or no age/observed value |
| Checks | one command, exit 0/1 | any check that cannot fail |
| Journal | append-only, each entry `what` / `why` / `undo` | entries without an executable undo |
| Repair playbook | classifies safe-repair vs escalate | repairs a restart-class fault unprompted |
| Independent audit | separate context, cannot repair | author audits its own work |
| Knowledge file | claims + verify commands | claims with no way to check them |
| Improvement loop | recurring failure → guard | guards added that cannot fail |

## 3. Loop cadence

| Loop | Cadence | May | May not |
|---|---|---|---|
| Watchdog | minutes | run checks, safe repairs | restart a live service |
| Audit | daily | find faults, write a report, journal | repair, restart, edit configs |
| Improvement | weekly | fix facts, add guards, update knowledge | weaken or delete a guard |
| Human | when escalated | anything | — |

## 4. Rules that do not bend

1. Never widen sandbox, approval policy, or the permission menu to make a task work.
2. Never handle credentials: no device codes, tokens, or keyring exports.
3. Never restart a live service or a stateful process to "apply" a change that
   could have been made without one.
4. Never claim health from a check whose failing case you have not seen.
5. Every change is journaled in the same action, with an undo that can be executed.
6. When a fact changes, fix every artifact that asserts the old fact in that change.
7. Escalate irreversible or externally-visible actions; do not infer permission.
8. A self-improvement that weakens the checks is a regression, not an improvement.

## 5. Conformance levels

| Level | Requires |
|---|---|
| **L0** | state report + checks that can fail |
| **L1** | L0 + journal with executable undos |
| **L2** | L1 + bounded repair playbook + independent audit |
| **L3** | L2 + falsifiable knowledge file + recurring-failure-to-guard loop |

Grade an install with `sh ~/Desktop/dsh-conform.sh` (exit 0 = L3).

## 6. Adopting this in a new environment

1. Write the state report first — an agent that cannot say where it stands cannot
   claim anything else.
2. Write one check, and deliberately break the system to watch it fail. If it does
   not fail, it is not a check.
3. Add the journal before the repair, so the first repair is recorded.
4. Add the audit before the improvement loop: self-editing without independent
   review is how a system talks itself into being correct.
5. Only then let the loop change its own guards.

## 7. Reporting honestly

State the observed value, the command that produced it, and what remains
unverified. "Verified" without a command is a claim about belief. When something
was fixed mid-task that predates the task, say so explicitly rather than folding
it into a passing result.
