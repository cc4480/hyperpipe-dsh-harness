# Continual learning for the backend agent loops — design + implementation order

**Date:** 2026-12-14 · **Auditor/author:** lead (DeepSeek Harness agent)
**Repo rule that shapes everything below:** `hyperpipe-dsh-harness/AGENTS.md` says
**"Plugins, not loop changes"** and **"No hardcoded tunables in plugins."** Nothing here edits
`packages/core/agent-loop`. Each capability is a plugin on an existing extension point, configured
from the profile YAML.

**Profile in scope:** `hyperpipe-dsh-harness/profiles/codemode/cordis.patch.yml` (the profile whose
sessions see only `mcp__parrot__search` + `mcp__parrot__execute`).

---

## 1. What "better continual learning" actually means here

An agent loop (training weights) learns between versions. A **session** loop learns nothing after it
ends: the next session starts from zero. The backend already records everything needed to learn —
what was asked, what was called, what failed, what the human rated — but **nothing reads it back**.

The four capabilities, in order of value:

| # | Capability | What it fixes | Status |
|---|-----------|---------------|--------|
| C1 | **Failure memory** — record tool failures with their recovery, recall before a retry | the model repeats the same broken call between sessions | missing |
| C2 | **Feedback → procedure** — turn negative ratings + notes into corrections | human corrections are write-only | missing (log-only) |
| C3 | **Outcome-scored recall** — rank recalled procedures by observed success | recalled advice may be wrong | missing |
| C4 | **Batch distillation** — one offline job promotes C1–C3 patterns into `skill-*` skills | knowledge stays in notes, never becomes capability | missing |

## 2. What the harness already gives you (verified, with receipts)

| Surface | Path:line | Use |
|---|---|---|
| `agent/pre-step` waterfall (can append messages / veto) | `packages/core/agent/src/runtime-types.ts:351` | inject a lesson **before** the step |
| `agent/turn-stopping` waterfall | `packages/core/agent/src/runtime-types.ts:418` | observe turn close |
| `TurnEndReason` map (`completed`/`aborted`/`blocked`/`error`) | `packages/core/session/src/types.ts:193-205` | durable outcome signal, stored by default |
| Existing corrective plugin to copy | `packages/guard/repeat-tool-reminder/src/index.ts:241` | the pattern: `ctx.on('agent/pre-step', …, next)` then `next()` |
| **Feedback exists but is log-only** | `packages/feedback/message-feedback/README.md` ("Feedback is log-only and does not enter model history") | **the ceiling C2 must break** |
| Skills hot-reload from disk (no restart) | `packages/skill/skill-filesystem/README.md` | a distilled skill reaches the next catalog |
| Durable note store | **not in this monorepo**: `vault/` + the `vault-memory` skill live in the Desktop install (`/home/celos/Desktop/hyperpipe-dsh-app/`) and are gitignored there | the store to write lessons into, outside the repo |

Confirmed by grep: **no host-side package reads `message-feedback`** — only its projection, the
Client UI, and the API remote. Nothing today turns feedback into model behavior.

## 3. Hard constraint this profile imposes: the agent cannot write memory itself

In `profiles/codemode/cordis.patch.yml` every general tool provider is `disabled: true`
(`tool-bash`, `tool-fs`, `tool-skill`, `tool-web`, `tool-todo`, …). Only these survive,
deliberately:

- `tool-fs-hashline` (`pc_read_file`, `pc_search_files`) — **read-only by instruction**
- the gateway `search` / `execute`

Consequence: **a codemode session cannot contact any learning.** It can read context that the
profile injects for it. So the write path must be **host-side**:

```
session ends ─► host plugin (agent/pre-step, session events) ─► writes vault lesson
                                                                 ▼
next session ─► profile injects recalled lessons (context) ─► model sees them
```

Optional extra: enable `tool-fs` **only** for `pc_edit` on the memory directory if you want the
agent to curate its own notes. That widens the surface — decide deliberately.

## 4. Design

### C1 — Failure memory (do this first)

- **Write:** on `session/event` for `tool/result` where the result is an error, record
  `{ tool, arguments, errorCode, errorMessage, recoveryCalls[], turnEndReason }` to
  `vault/lessons/<tool>.md`. Deduplicate by a hash of `(tool, normalized arguments)` and increment a
  `seen` counter, so a known trap gets a stronger signal each time instead of a new paragraph.
- **Read:** at `agent/pre-step`, before the model's next `execute` call, look up lessons matching the
  tools the model is about to call and append **one** short advisory message. Reuse
  `repeat-tool-reminder`'s shape: advisory, never blocking.
- **Why it works:** `TurnEndReason.error` is already durable, so "this procedure failed" is real
  evidence, not a guess.

### C2 — Feedback becomes a procedure (the real gap)

Today `message-feedback` is write-only. Two ways across:

1. **Subscribe** in a new host plugin to the feedback projection and, on a negative rating, ask a
   small model job to rewrite the failed turn into a *procedure* (precondition, steps, failure modes)
   written to `vault/lessons/`. This keeps the canonical log untouched and is fully plugin-side.
2. **Admit feedback into the next turn's context.** "Log-only" is a deliberate design decision
   (`README.md`), so overriding it upstream is a loop/session-format change and needs its own
   Agent Note plus an upgrade guide. Prefer (1) until proven.

Rate the output: a *negative* rating with a note is the highest-signal training example the system
will ever get. It is currently thrown away.

### C3 — Outcome-scored recall

Every recalled lesson carries its record: `helped` vs `hurt` counts, derived from later
`TurnEndReason` for turns that received it. Recall sorts by that ratio and **drops** a lesson that
has been shown but not improved outcomes. Without this, a bad lesson is repeated forever — the same
failure mode as the 12-11 STE audit, where a lossy summary became authoritative.

### C4 — Batch distillation

A scheduled job (`packages/schedule`, offline) reviews `vault/lessons/` and promotes repeated,
proven patterns into a `skill-*` directory under the skill root. `skill-filesystem` hot-reloads, so
the new skill reaches the next session with no restart. This is the step that turns memory into
**capability**, and the only one that needs a model (not the tightly-scoped codemode session).

## 5. Anti-patterns to avoid (learned from this repo's own audits)

1. **Do not inject free text as fact.** Every injected lesson must cite its evidence (session id,
   tool, error code). A lesson without a receipt is a rumor. The 12-11 H1 finding is exactly what
   happens when lossy, unsourced text becomes authoritative history.
2. **Bound the injection.** Lessons cost tokens on every step. Cap at N lessons / M bytes, and only
   inject when the upcoming tool actually matches. Unbounded recall is a context leak.
3. **Deduplicate by normalized arguments, not prose.** Otherwise the vault grows without bound and
   the top-ranked lessons are the ones that failed most verbatim, not the most instructive.
4. **Score negatively too.** A system that only records wins learns to confidently repeat losses.
5. **Respect the read-only instruction on `tool-fs-hashline`.** Do not quietly turn it into a write
   channel; widen the surface explicitly if you want agent-authored notes.
6. **No hardcoded tunables.** Thresholds, caps, retention, and the model used for distillation are
   validated `Config` fields in the plugin, set from `cordis.patch.yml`.
7. **Hashline/prompt injection is a live risk.** Lesson text originates from tool output and user
   notes, i.e. untrusted. Sanitize and quote it the way the shim quotes role labels
   (`shim-lib.mjs`), and never let a lesson carry a tool-call-looking payload.

## 6. Implementation order

| Step | Deliverable | Risk | Why first |
|---|---|---|---|
| 1 | `packages/guard/lesson-recall` (C1 write + read, advisory) | Low | pure plugin, no format change, biggest loop-breaking win |
| 2 | Feedback subscriber plugin (C2, option 1) | Low | turns the only human signal into durable procedure |
| 3 | Scored recall (C3) | Low | stops bad lessons from compounding |
| 4 | Distillation job (C4) | Medium | needs a model job and a skill-root write policy |
| 5 | *(optional)* `pc_edit` on memory dir | Medium | widens the codemode surface; only if the owner wants agent-curated memory |

Steps 1–3 are all `ctx.on(...)` plugins and need no change to `agent-loop`, `SessionEventMap`, or
the SDK projections. Step 4 needs an offline job only.

**Verification for each step:** a keyless recorded-session snapshot (repo policy: every
model-visible change updates one), a real-composition test through the Loader
(`packages/AGENTS.md`: product-visible plugins require one), and an HMR disposal test.

## 7. What this design deliberately does not do

- It does not fine-tune anything. Learning here is **procedural memory**, not weights.
- It does not put feedback into the session log by default (C2 option 1 is chosen over looping it
  into model history).
- It does not automate self-modification of skills. Step 4 proposes skill text; promotion stays a
  reviewable write.
