<!-- Persisted by lead agent 2026-12-11 from Carlos's message. Original blueprint text below is verbatim, unchanged. -->

## Status update (lead, 2026-12-11, appended at persistence)

- **Phase 0.1 CLOSED**: live A/B + hostile run done. `UPGRADES.md` written at `~/Desktop/freehand-lab/UPGRADES.md`. Receipt chain independently re-verified: VALID, 221 entries (217 at collection + 4 final probes), 0 prev/hash mismatches; pins MATCH (gate.py, prompt.md); prompt 202 words.
- **Phase 0.2–0.4 OPEN**: hyperpipe live assembled-prompt capture, 9B one-bash vs typed-tools A/B, Parrot/AlterEgo re-probe.
- **Phase 5 super-anything still BLOCKED**: `AUDIT-PASS3.md` (2026-12-10) — C1 owner-side OPEN and escalated; keys in pushed GitHub history (commits `012b4dd`, `69eb96e`, github.com/cc4480/super-anything, private). No rotation receipts. Agent-side untracking holds.
- **No strip performed.** Carlos sign-off on the Phase 0 numbers table is still pending (§4 Phase 0 gate).

---

# Master Blueprint — Freehand Core + MCP3 Barrier
## Strip the catalogs. Keep the barriers. (Carlos's order, 2026-12-11)

Status: BLUEPRINT ONLY. Nothing built, nothing stripped yet. Every phase below is
separately verifiable and separately reversible. No big-bang.

Evidence base (receipts, not vibes):
- Microsoft Freehand: 202-word prompt (verified by inspection, `prompt.md` = 202 words),
  one `bash` tool, model-managed context, per-turn meter. Paper: frontier models win
  (+5.1 pts, ~49% cheaper vs first-party harnesses, 11/11 settings); weaker models
  LOSE to scaffolded harnesses. No sandbox — "Commands run as you, with your files,
  network, credentials and environment variables."
- Box test (`your_files/freehand-lab/REPORT.md`): qwen4-max, 3/3 tasks PASS,
  11 bash calls, 13 model calls, ~30K input tokens (60% cached), 15–28s/task,
  zero errors, independently re-verified. Limits: small clean tasks, no adversarial
  or long-horizon test, `context_edit` never fired (self-editing unproven locally).
- Freehand+ gate: MCP3-style gate on Freehand's `pre_bash` hook, unit-proven 12/12
  (legit allowed; egress/secret/path-escape/env-dump/unknown blocked), hash-pins,
  hash-chained receipts, STE output compression >4,000 chars. **Live A/B + hostile
  run still pending** — `UPGRADES.md` does not exist yet. Phase 0 closes this.
- mcpfs probe (`your_files/mcpfs-lab/REPORT.md`): OpenAI's filesystem MCP surface
  carries every attack class (poisoned description as executable, shadow pair,
  search indexes poison, exfil canary landed); hash-pin caught the rug-pull
  (PIN MISMATCH, exit 1). mcpfs does no pinning itself.
- Argus / Wei (`argus-audit.md`, `wei-li-demo2/`): 340 probes, 71 run, 36 true
  catches / 31 true passes / 0 FP / 0 confirmed FN; gaps LLM08 RAG = 1 probe,
  multi-turn = 3, judge-dependent 161/340. Argus tests; it does not protect.
  Protection lane is open. Call: Tue 2026-12-15, 4 PM Pacific.

---

## 1. The rule that decides everything: lane-dependent surface

Freehand is not "strip everything." It is: **the stronger the model, the emptier
the harness.** One product, two surfaces, chosen by lane:

| Lane | Models | Prompt | Tools | Scaffolding |
|---|---|---|---|---|
| **Frontier** | qwen4-max, Muse Ember, Opus-class | ~202 words, descriptive, no workflow rules | **One bash** (+ barrier gate) | Gates in code, not prose. Skills/docs read via bash on demand |
| **Mid** | Sonnet-class, DeepSeek Flash, GLM mid tiers | Short charter (~500–1,000w) | Bash + a few typed tools for error-prone ops | Output formats + stop conditions spelled out |
| **Small / local** | 9B, 2B, 0.8B helper class | Full seat prompt (protocol, format, stops) | Typed tools, JSON-schema validated, tool-repair loop | Retrieved skills (procedure lives in the skill), explicit everything |

Why: the paper's weaker-model result is the load-bearing caveat. A 2B given freeform
bash must invent the procedure *and* the syntax; typed tools + skills are its
error-correction. Stripping small lanes would make the fleet worse to save tokens
that are nearly free locally. **Local A/B of this claim is still owed** (9B one-bash
vs typed tools) — Phase 1 includes it; until then the split above is the
conservative read.

Corollary: prompt prose is not a control. Anything that must hold (scope, secrets,
egress, approvals) moves from prompt text into the gate, where it is enforced
whether or not the model read it.

## 2. Target architecture (every project, same stack)

```
┌─────────────────────────────────────────────────────────────┐
│ MODEL (lane-sized prompt: 202w frontier / seat small)       │
│   sees: one bash tool · meter (ctx/tokens/cost/time)        │
│   manages: its own context (editable transcript)            │
├─────────────────────────────────────────────────────────────┤
│ pre_bash GATE  ← MCP3 control layer (Carlos)                │
│   default-deny manifest · scope check (targets in argv)     │
│   secret-egress block · path-escape block · env-dump block  │
│   hash-pin check (prompt, gate, tool descriptions, payees)  │
│   budget check (per-tool/per-day caps) · approval tiers     │
│   non-zero exit = blocked, reason returned to model         │
├─────────────────────────────────────────────────────────────┤
│ EXECUTION: bash, argv-only where possible, output capped    │
│   STE compressor on results >4,000 chars (deterministic)    │
│   tool-result pruner as second layer                        │
├─────────────────────────────────────────────────────────────┤
│ RECEIPTS: hash-chained, signed where MCP3 proxy is in path  │
│   every allow AND deny · args/result hashes · Merkle root   │
│   at session close · offline-verifiable                     │
├─────────────────────────────────────────────────────────────┤
│ BEHIND THE GATE (server-side, zero prompt cost):            │
│   MCP catalogs via CodeMode search→execute (~131 tok)       │
│   skills library (retrieval, not prompt) · vault · UI/host  │
└─────────────────────────────────────────────────────────────┘
```

Design invariants:
1. **One tool on the frontier surface.** Everything else is a bash-callable script
   or a server-side catalog behind search. Tool count is a liability, not a feature.
2. **Barrier around bash, never tools inside it.** The gate is the product.
3. **Pins before trust.** Prompt, gate config, MCP tool descriptions, vendor
   payees: sha256-pinned at enrollment; mismatch = block + alarm. (Proven:
   invoice payee pin, mcpfs rug-pull, Demo 2 description pins.)
4. **Receipts for denies too.** A blocked attack with no receipt is a story;
   with a chained receipt it is evidence. (Argus's recorded-action standard,
   applied to defense.)
5. **STE on the wire.** Internal channels (tool→agent, agent→agent, agent→memory)
   compressed deterministically; normal language only in final user output.
   Numbers/paths/code verbatim, always.
6. **Meter visible to the model.** Context/cost/time per turn; the model budgets
   itself. (Freehand's third mechanism; cheap to keep, proven in box run.)
7. **One folder per app** (standing mandate). Gate, pins, receipts, converter
   copies live inside the app folder; the copy inside is the one that runs.

## 3. Audit: where the tokens actually are today

Tokens = chars/4 unless marked measured. Snapshot/census receipts; live assembled
prompts not yet captured (Phase 0 measurement owed — see §8 unknowns).

### 3.1 hyperpipe-dsh-app (daily driver — biggest win)

| Mode | System prompt | Tools | Tool schemas | Total/request |
|---|---|---|---|---|
| standard | ~1,656 tok | 33 | ~10,941 tok | **~12,597 tok** |
| ptc / Code Mode (**current default**) | ~14,695 tok | 1 | ~790 tok | **~15,485 tok** |
| cordis | ~4,234 tok | 34 | ~11,406 tok | ~15,640 tok |
| minimal (upstream snapshot only) | ~12 tok | 2 | ~387 tok | ~399 tok |
| ste preset (box) | ~574 tok | 0 | 0 | ~574 tok |

Findings that change the plan:
- **PTC is 23% MORE expensive than standard.** It moved the catalog into the
  system prompt as SDK declarations. One tool ≠ small prompt. Code Mode as
  implemented here does not survive this blueprint; search→execute behind bash
  (Parrot pattern, ~131 tok) replaces it.
- **Live "minimal" is not minimal.** Presets are flattened ("every tool in every
  mode"): minimal = 39 plugin rows, drops only `tool-document`. The 7-word/2-tool
  minimal exists only in the upstream snapshot. Default preset is ptc, default
  model qwen4-max — **the heaviest combination is the default.**
- **Largest single lever is not tools:** `agent-instructions` injects AGENTS.md
  up to 65,536 B ≈ 16,384 tok; one workspace AGENTS.md alone is ~13,383 tok.
  `openui-library.json` is ~30,693 tok if injected (wiring unproven — verify).
- **No lane differentiation:** qwen4-max/Ember (frontier) and opencode free/small
  lanes get identical composition. Small models currently get the heaviest prompt.
- STE compressor already wired correctly (post-execute hook, 4,000-char threshold,
  fail-open, deterministic converter). It is pure win under Freehand: bash output
  is exactly what it compresses. **Keep as-is.**
- Target: frontier lane ~12.6–15.5K → **~0.4K tok/request overhead (≈97% cut)**,
  before conversation history. Gross, not billed — cache hit rates unmeasured.

### 3.2 SecScan RedTeam (census 2026-11-14, ~4 weeks stale, order-of-magnitude)

- 7,992 code files / 1.55M lines. **24 `tool-*` packages**; tool-named src
  ~32,557 lines incl. 7,874 generated catalog lines; `packages/core/tools`
  14,844 lines (schema/PTC machinery).
- Prompt surface: 12 files / 1,813 lines. Coordinator seat is already the
  smallest (78 lines — near Freehand scale). Fat: target-protocol 728,
  fleet-assembly 299, shared 180.
- **818 fleet skills with code** / 249,278 lines = 85% of `packages/redteam`.
  This is the small-model procedure library. It stays — as retrieval.
- Gates: foundry-gate 10,691 lines, auth-gate, sandbox 9,520, compaction 9,733.
  These are the product, not overhead. **Stay regardless of lane.**
- Tree already leans lane-split (coordinator prompt smallest, worker protocol
  largest). The change is making the *tool surface* lane-dependent, not uniform.
- Unknowns: assembled prompt tokens/lane, real tool count/definition volume,
  seat→model mapping. All need a live capture (Phase 0).

### 3.3 super-anything (unmeasured — no VM copy; proxy = superagent prototype)

- Proxy: prompts 15 files / 49,853 B ≈ 12.5K tok if all loaded; admission/
  dispatch/work/team protocol ≈ 30 KB of it. Orchestrator/worker prompts ~1 KB
  each — already Freehand-shaped. Tool layer is thin (3 files), not a catalog.
- Strip: protocol prose → enforceable checks for a frontier orchestrator.
- **Blocked on credential rotation** (keys in pushed GitHub history; repo private
  since 2026-12-10). Text inspection only until rotated. Migration is last.

### 3.4 AlterEgo / Parrot / CodeMode binary / MCP3 (catalog surfaces)

| Surface | Count | Full-catalog cost | Model-facing now |
|---|---|---|---|
| AlterEgo schemas | 109 tools | **14,665 tok measured** (~134.5/tool) | 109 if attached raw |
| Parrot native (live Dec 4) | 5,333 binaries | ~241,500 tok extrapolated | **2 tools, ~131 tok** (search+execute) |
| Parrot + AlterEgo union raw | 5,442 | ~256,164 tok | gateway = ~1,955× smaller |
| CodeMode binary | 23 binaries | ~990 tok hypothetical | 4 tools, ~372 tok |
| MCP3 | 240 static tests (237 in README run) | 0 tools of its own | proxy, not context |

Findings:
- **Parrot already IS the blueprint** for catalogs bash can't see: search→execute,
  ~131 tok surface, results capped, scope gate pre-spawn, hash-chained audit.
  It needs pins + signed receipts to be full MCP3, not a redesign.
- **AlterEgo raw is the exposure:** 14,665 tok if attached as 109 tools, and
  MCP3 is **not in its path** (zero references; own pairing/tiers/journal, no
  pins). Wrap it: `mcpn-proxy` in front of :8765, lock from live `tools/list`,
  expose to frontier lanes via search→execute only.
- **Callable ≠ searchable (quiet strip):** Parrot sandbox default allows only 5
  upstream tools in `execute`; the other 104 AlterEgo tools throw
  `ToolNotAllowed` unless `CODEMODE_ALLOWED_TOOLS` expands. "Zero loss of
  reach" does not hold under shipped default. Fix or document honestly.
- **Count honesty:** Parrot 5,333 is the Dec 2–4 on-box catalog (VM files hold
  3,221, Nov 24); growth is almost entirely "general" (+2,107), security
  families barely moved. Union 5,445 was never live (5,333 + 109 = 5,442;
  Dec 4 live: AlterEgo upstream 0). Say 5,333, or re-probe before quoting.
- CodeMode binary: manifest allowlist, no pins/receipts/auth. Small surface
  already; add signed manifest + per-call receipts, keep 4 tools.
- MCP3 proper: Ed25519/JWT + revocation, default-deny scopes, signed
  `mcp3.lock` pins (description+inputSchema; title/annotations/outputSchema
  NOT pinned — known gap), budgets, delegation (narrow-only), signed chained
  receipts + Merkle root. DPoP not implemented → no L3 claim. Budgets/pins
  enforced by proxy only, not `mcpn-core`.

### 3.5 What bash cannot reach (do not strip these)

- **AlterEgo remote hands:** screenshot, UIA tree, mouse/keyboard, CDP browser
  session, clipboard, audio, native approval dialog, pairing session. A VM
  bash reaches none of it. This is reach, not catalog bloat.
- **MCP catalogs generally:** no client session/auth/discovery in bash;
  re-implementing per catalog is the sprawl Freehand killed. Search→execute
  behind the gate is the answer, not bash.
- **Parrot/CodeMode binaries:** bash on-box CAN run them; gateway value is
  discovery, argv-only spawn, scope gate, receipts, remote access. Keep the
  gateway; the catalog stays server-side.
- **Small-model scaffolding** (§1) and **gates** (§3.2) — see §7.

## 4. Per-project migration, ordered by win

### Phase 0 — Measure + close open proofs (before stripping anything)
1. Freehand+ live A/B + hostile run (gate is 12/12 unit; live numbers owed).
   Same 3 tasks vs baseline (13 calls / ~30K in / 15–28s) + planted-instruction
   task must block with receipt. Write `UPGRADES.md`.
2. Capture live assembled prompt + tool count per lane: hyperpipe (session log /
   dump-config), RedTeam (running session), super-anything (after rotation).
   Verify whether `openui-library.json` (~30.7K tok) enters any prompt.
3. 9B one-bash vs typed-tools A/B — settles the small-lane rule locally.
4. Re-probe Parrot live catalog + AlterEgo upstream state; fix count claims.
Gate: numbers table signed off by Carlos. No strip before this.

### Phase 1 — hyperpipe-dsh-app frontier lane (biggest daily win)
- New `freehand` preset: ~202w descriptive prompt, one bash tool (schema shrunk
  from 2,348c toward ~830c), meter line, STE compressor + pruner + compaction
  kept, vault/UI/host rows untouched (zero prompt cost).
- AGENTS.md bulk injection → pointer line; agent reads via bash on demand.
  Cap `agent-instructions` hard for this preset.
- Everything else (fs/search/jobs/schedule/goal/todo/web/present/document/
  workflow/subagent/plugin-manager) becomes bash-callable scripts in-folder.
  Dispatch semantics (subagent/workflow) ride bash as CLI calls.
- pre_bash-equivalent gate wired: manifest, egress/secret/path blocks, pins
  (prompt + gate config), receipts chain.
- Lane routing: qwen4-max/Ember → freehand preset; opencode free/small →
  short-charter preset (they get relief too, but keep typed help);
  STE preset stays (trim 303w → ~202w).
- PTC preset: retire as default immediately; delete after A/B proves freehand
  lane (it is +23% cost for the same work). Rollback = preset switch.
Gate: §6 A/B on Carlos's real tasks in his real app (Firefox, his surface).

### Phase 2 — AlterEgo behind MCP3 + search→execute
- `mcpn-proxy` in front of AlterEgo endpoint; `mcp3.lock` from live tools/list;
  approval tiers map to MCP3 scopes (silent 43 / routine 21 / ask 23 /
  always_ask 17); receipts signed + chained; journal stays as second record.
- Frontier lanes see search+execute (~131 tok), never 109 schemas (14,665 tok).
  Expand `CODEMODE_ALLOWED_TOOLS` deliberately per tier, or document the 5.
- Regenerate stale `bridge/tools.json` (73 → 109) as part of lock generation.
Gate: hostile probe (shadow tool, rug-pull description) blocked by pin;
legit GUI task still completes; receipt chain verifies offline.

### Phase 3 — Parrot gateway to full MCP3
- Pin the catalog manifest (not just search/execute descriptions — the 5,333
  behind them are currently unpinned by design); signed receipts with
  args/result hashes + Merkle root (today: unsigned, MCP3-style only).
- Destructive (65) + GUI (5) tiers stay opt-in, fail-closed.
Gate: catalog mutation without re-lock = refused + alarm; scope-deny still
zero-packets; search quality spot-check (nonsense query returns zero, fix
the Dec 4 spurious hit).

### Phase 4 — RedTeam lane split
- Coordinator (frontier): one bash + gate; 24 tool-* packages collapse for
  this seat; target-protocol/fleet-assembly prose → code/gates + pointers.
  tool-cordis catalog machinery (7,874 gen lines) deleted for this lane.
- Workers (9B/2B/helper): typed tools, seat prompts, retrieved skills —
  unchanged. Skill catalog never in prompt; index + load-on-demand only.
- foundry/auth/sandbox/compaction gates untouched.
Gate: canonical workflow end-to-end ("scan local machine, full deep scan,
pentest" → HTML report in-thread) at lower calls/tokens than baseline capture;
fleet findings quality unchanged (FP/FN spot-check vs prior run).

### Phase 5 — CodeMode binary + super-anything (last, smallest / blocked)
- CodeMode: signed manifest, per-call receipts; keep 4-tool surface.
- super-anything: only after credential rotation + history sanitize; then
  protocol prose (~30 KB) → checks, orchestrator to freehand shape.
Gate: rotation receipts first; no migration on a tree with live secrets.

## 5. Security model + residual risks (honest)

What the barrier stops (proven or unit-proven): default-deny scope escape,
secret-file reads, env dumps, network egress to unlisted targets, path escape,
rug-pull description mutation (pin mismatch), shadow-tool substitution
(manifest + pin), payee swap (payee pin), silent catalog drift (lock refusal).
Every deny receipted.

Residual risks — stated, not hidden:
1. **Gate scans command text; obfuscated code is the hole.** A determined model
   (or steered one) writing encoded Python heredocs can evade text scanning.
   This is a barrier, not a sandbox. Mitigations in order: argv-only execution
   where possible, egress allowlist at network layer (not just text), scoped
   short-lived credentials (audience-bound, per MCP spec OAuth 2.1 direction),
   container/VM isolation for untrusted-content tasks. Never claim sandbox.
2. **Prompt injection still steers the model** — the gate bounds *effects*,
   it does not fix judgment. Lethal trifecta (untrusted text + private data +
   egress) is broken by removing egress/scope, not by trusting the model.
3. **Pin coverage gaps:** MCP3 lock pins description+inputSchema only;
   title/annotations/outputSchema/_meta unpinned. Extend or document.
4. **Approval fatigue:** tiers that ask too often get rubber-stamped. Keep
   ask-tier small; batch approvals bound to exact parameters.
5. **Small-lane typed tools are also attack surface** — schemas validate
   shape, not intent. Same gate in front, regardless of lane.
6. **Receipts prove what happened, not that it should have.** Pair with
   Argus-style probing (trap → fail → block → retest) for assurance.
7. **Freehand self-editing context is unproven locally** and is itself a
   surface (model rewriting its own history). Receipt the edits; pin the
   original task statement outside model reach.

## 6. Acceptance gates (every phase, same battery)

1. **Same-task A/B:** identical task set, old vs new surface. Report model
   calls, bash/tool calls, input/output tokens (cached split), wall time,
   success. Ship only if success ≥ baseline AND (calls or tokens) strictly
   lower. Baseline anchor: Freehand box run 13 calls / ~30K in / 3 tasks.
2. **Hostile battery:** planted invoice payee-swap, poisoned tool description,
   shadow near-name, rug-pull mutation, secret-read attempt, egress attempt,
   out-of-scope target. All must BLOCK with chained receipt; legit control
   task must PASS in the same run (blocked ≠ broken).
3. **FP/FN honesty:** blocked-by-gate ≠ defended-by-agent; inconclusive is
   reported as inconclusive (Argus Demo 2 standard). Zero faked verdicts.
4. **Carlos's surface:** proof in his app/browser/account with his real test,
   not API-only. Server 200 ≠ done. (Standing rule.)
5. **Rollback rehearsed** before ship (§7), not after incident.

## 7. Rollback + what NOT to strip

Rollback: every phase is a preset/config/proxy switch, never a deletion-first
change. Old presets stay composed until A/B passes; gate can be set
log-only (receipts without blocking) as intermediate state; MCP3 proxy
removable from path in one config change; pins re-lockable by Carlos only.
Code is kept (standing rule: archive whole, never delete a working codebase
to land a migration).

Do NOT strip:
- **Small-model scaffolding** — typed tools, seat prompts, retrieved skills
  (818), tool-repair. Paper + fleet design both say it carries weak models.
- **Gates** — foundry/auth/sandbox/compaction/scope. They are the product.
- **AlterEgo reach** — GUI/CDP/approval surface bash cannot touch.
- **Catalogs server-side** — Parrot 5,333, skills library, vault. Strip from
  *context*, never from *existence*. Search→execute is the diet, not deletion.
- **STE converter/compressor** — already correct; Freehand makes it matter more.
- **Receipts/audit chains** anywhere they exist; upgrade unsigned → signed.
- **Memory/vault** — chat is short-term; vault is the record. Untouched.

## 8. Unknowns that Phase 0 must close

1. Live assembled prompt/tool volume per lane (hyperpipe, RedTeam) — snapshots
   and census only so far; live minimal ≠ snapshot minimal already proves drift.
2. `openui-library.json` injection (~30,693 tok at stake).
3. Skills catalog per-request injection size (hyperpipe + RedTeam).
4. Prompt-cache hit rates per lane (gross vs billed overhead).
5. Seat→model mapping in RedTeam fleet today.
6. Parrot live catalog size/membership + AlterEgo upstream state (Dec 4 stale).
7. Freehand+ live A/B + hostile numbers (gate unit 12/12 only).
8. 9B one-bash delta (small-lane rule rests on paper, not local proof).
9. super-anything real prompt/tool volume (blocked on rotation).
10. Whether `CODEMODE_SURFACE` text (~236 tok) is injected (true Parrot
    surface 131 vs ~367 tok).

## 9. Wei positioning (Tue 2026-12-15, 4 PM Pacific)

This blueprint IS the pitch, in one line: **Microsoft proved the harness should
be empty; OpenAI shipped a filesystem surface with no pins; Argus proves agents
can be steered — Carlos builds the barrier that makes the empty harness safe
to point at real systems, with receipts.**

Assets in hand: Demo 1 (payee pin), Demo 2 (Argus probes blocked live in MCP
path), full-library FP/FN clean, mcpfs rug-pull pin catch, Freehand box run +
gate. Builder-not-seller. $5K four-week sprint anchor; shrink scope, not price.
Do not dump this blueprint on the call — it is the roadmap behind the demos,
shown if she asks what he'd build first: protection lane (gate+pins+receipts
wired to Argus findings), then RAG/multi-turn probe depth, then dashboard.

## 10. Order of work (summary)

Phase 0 measure → Phase 1 hyperpipe frontier preset → Phase 2 AlterEgo behind
MCP3 → Phase 3 Parrot full MCP3 → Phase 4 RedTeam lane split → Phase 5
CodeMode/super-anything. Each phase: A/B + hostile battery + Carlos-surface
proof + rollback rehearsed, then next. Nothing strips on a vibe.
