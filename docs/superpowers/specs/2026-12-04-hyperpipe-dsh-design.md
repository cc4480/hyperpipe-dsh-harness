# HyperPipe v0.3 on DeepSeek Harness: design

Status: draft for approval, 2026-12-04
Source blueprint: `~/Downloads/build_agent_master_blueprint_dsh_hyperpipe.md`
Reference implementation: `~/hyperpipe-dsh/hyperpipe-mcp3-v0.3/` (unpacked from `hyperpipe-mcp3-v0.3.zip`)

## 1. Intent

Build a new coding-agent harness, separate from parrot-ai, anything-suite and every earlier build. It runs on the newest DeepSeek Harness (`dsh`), uses `dsh`'s own tools and logic wherever they exist, and upgrades the agent logic with the HyperPipe-MCP3 v0.3 techniques. The superagent prototype is integrated natively into `dsh` and supplies authorization, the operator panel and watchdog recovery.

Why: `dsh` and the superagent spend too many tokens. HyperPipe v0.3 measured large cuts in tool schema, context and edit tokens, plus speed gains, in its Python reference. The goal is to carry those gains into a real, maintained harness and beat the leading 2026 coding harnesses on speed and tokens without losing pass rate.

## 2. Goals, non-goals, anti-goals

Goals
- Every v0.3 technique works inside `dsh` 0.2.3-alpha.3: Code Mode surface and 3-tier router, Python Code Mode, MCP 2026-07-28 bridge gate, Hashline editing, sPTC + DAG + CPU-aware PASTE, warm sandbox pool, abort-and-replay with rollback, frozen prefix + epoch observation masking.
- Code Mode runs Python (v0.3 style) and TypeScript (native), both on `dsh`'s one code-runner slot (`ctx.ptcRuntime`), chosen by config.
- Each technique reuses the `dsh` package that already owns that job (table in section 5) and upgrades it, instead of adding a parallel copy.
- The superagent becomes native `dsh` packages instead of a separate bundle.
- Models: DeepSeek only, through the native `llm-deepseek` adapter. The user enters the API key in the app (native credentials and settings); nothing reads a key from files in this project.
- Every piece has unit tests that mirror the matching v0.3 test cases.

Non-goals
- Benchmarks and the acceptance gates in section 7. They run in the app once it is ready, not as part of this build.
- Local and looped models (llama.cpp, Spark-X2.6-4B, LoopCD, SenseNova-Loop-9B) and model-tier routing. Deferred; the `llm-pi-ai` adapter can add them later without design changes.
- Windows support in the first pass. Linux (Parrot OS, `bwrap`) first; the design keeps `dsh`'s Windows sandbox seam (`sandbox-windows-acl`) untouched so Windows can follow.
- Upstream pull requests to `deepseek-ai/*`.
- Reproducing the blueprint's competitor leaderboard (Composio, Tensorlake, Morph figures). Those are the author's numbers and are not checked here.

Anti-goals (a failure even if it works)
- Token or speed gains bought with a lower pass rate than stock `dsh`.
- Any speculative execution of a mutating or approval-gated tool.
- A model-visible input that cannot be rebuilt from the session log (breaks `dsh`'s "model-visible means logged" rule, and with it replay and fork).
- Silent edits to the `dsh` agent loop. Loop changes are allowed when a technique has no extension point, but each one is listed in section 6 and recorded in `docs/architecture.md`, as `dsh` requires.

## 3. Constraints found in the code

- `dsh` HEAD is `841f76d3c5`, release `dsh-v0.2.3-alpha.3` (2026-11-28), the newest tag. Pre-stable: public APIs change between releases.
- `dsh` needs Node `^24.22.3 || >=26.13.1` and pnpm 11.28.5. The default Node here is 22.23.5, which crashes pnpm; Node 24.22.3 is installed through nvm and is used for all work.
- `dsh` Code Mode is native: `core/tool-registry-ptc` presents `run_code`, and the `ctx.ptcRuntime` slot runs the program. The slot declares a `language`; the shipped provider, `ptc-runtime-node`, is TypeScript and starts a fresh process each time. The slot's contract says other languages need their own provider and presentation, which is how Python joins.
- `dsh` already confines processes with `bwrap` and landlock (`sandbox/sandbox-local`), spills large outputs (`spill`), prunes old tool results (`compaction/compaction-tool-result-pruner`), guards repeated tool calls (`guard/repeat-tool-reminder`), and has an MCP client (`mcp/mcp-client`).
- `dsh` model adapters: `llm-deepseek` and `llm-pi-ai`. This build uses `llm-deepseek` only.
- The superagent prototype is a `dsh` bundle for one GitHub repository (GitHub and optional Feishu sources, Policy, Tickets, web panel). It targets `dsh ^0.2.1-alpha.2` and peer packages at that version, so it needs porting to 0.2.3-alpha.3 as it moves in.
- `benchmark_v03.py`, named in the blueprint, is not in the zip; benchmarks are deferred to the app anyway. The zip's `test_full_harness_v03.py` is the behavior reference for the ports.
- `dsh` repository rules apply to code inside the clone: strict TypeScript, ESM, JSDoc on exports, Cordis `ctx.effect()` registrations, no hardcoded tunables (config fields instead), typed `HarnessError` failures, per-file 100% coverage under `test:coverage`, locale-owned UI copy, session snapshots for model-visible changes.

## 4. Approaches considered

A. Separate bundle repo next to `dsh`, never editing `dsh`. Cheapest upgrades, but it cannot change agent logic the extension points do not reach.
B. Work inside an independent copy of the `dsh` source: new packages for new capabilities, direct upgrades to the native packages that own each job, and recorded loop changes where needed. Inherits `dsh`'s build, test and type gates and its strict rules; a later `dsh` release becomes a manual import diffed against the recorded source version.
C. Python v0.3 sidecar behind `dsh`'s JSON-RPC SDK, as the blueprint describes. Keeps the measured Python code, but runs a second agent runtime beside `dsh`'s native one and duplicates its sandbox, PTC and MCP.

Picked: **B**, because the user asked to use all native tools and logic and to upgrade the agent logic itself to v0.3. The superagent moves into the `dsh` clone as native packages.

Language split (decided with the user): host-side logic (router, MCP gate, Hashline, speculator, context, replay) is TypeScript inside `dsh`'s packages, because that is where those jobs live. Code Mode programs can be Python: a new `ptc-runtime-python` provider fills the same `ctx.ptcRuntime` slot as the native TypeScript one, carrying over v0.3's worker (`sandbox_os.py`) and its rules. The Python v0.3 package stays in the project unchanged as the reference; its tests define the behavior each piece must match.

## 5. Where each v0.3 technique goes

| v0.3 module | Native `dsh` owner to upgrade | Work |
|---|---|---|
| `router.py` 3-tier router; 2-tool surface | `core/tool-registry-ptc`, agent presets, `agent/pre-step` | Freeze the model-facing surface to `search` + `run_code` in Code Mode; route each request to direct tool call, search-only or Code Mode with the v0.3 thresholds (`tool_count <= 16` and single lookup, `> 16` single, chains and fan-outs). Route tags go in the tail message, never the system prompt. Add Python presentation (typed `tools.*` stubs, usage instructions, the v0.3 static lint with one repair turn) beside the TypeScript one, switched on the runtime's `language`. |
| `sandbox_os.py` Python worker | new `ptc-runtime/ptc-runtime-python` on `ctx.ptcRuntime`; `sandbox/sandbox-local` | Python provider for the code-runner slot: v0.3 NDJSON worker protocol, `SAFE_BUILTINS`, AST ban on imports and dunders, `python3 -I -u`, stripped env, confined by the native `bwrap` profile with network unshared. `language: 'python'`. Selected by config; the HyperPipe profile defaults to Python. |
| `bridge.py` MCP gate | `mcp/mcp-client`, `mcp/mcp-manager`, `spill` | MCP `2026-07-28` headers (`MCP-Protocol-Version`, `Mcp-Method`, `Mcp-Name`, `X-Audit-Tag`), `tools/list` sync honoring `ttlMs` and `cacheScope` with fail-closed expiry, description sanitizer, unknown or non-`readOnlyHint` tools default to approval-gated, 40,000-char cap stored as `hdl_<10-hex>` handles through `spill`. |
| `hashline.py` | new `fs/tool-fs-hashline` on `ctx.fs`; `fs/tool-fs-search`; `guard/repeat-tool-reminder`; `lsp` | `LINE#HASH` read and search output (2-char blake2b, alphabet `ZPMQVRWSNKTXJBYH`, byte-compatible with v0.3), atomic edit with `[E_STALE_ANCHOR]`, `[E_INVALID_PATCH]`, `[E_FILE_CHANGED]`, 3-strike `[E_NOOP_LOOP]`, bottom-up apply, temp-file-then-rename, pre-edit snapshot for rollback, inline syntax diagnostics in the edit result (parser first, `lsp`/`tsc`/`ruff` when available within budget). |
| `speculator.py`, `dag_executor.py` | `agent/assistant-stream` listener, `tools/pre-execute` waterfall | sPTC: parse completed lines of a streaming `run_code` program and prefetch literal read-only calls (a small literal-call parser per language; Python lines follow v0.3's `ast` rules). DAG: run independent read-only calls of a program concurrently up to the first write. PASTE: Locate to Examine always; Edit to Verify only off `local_cpu` (`spare_cores < 4`). Write barrier: a mutating or approval-gated call never speculates and invalidates the cache. Hardware profile is a config field. |
| `sandbox_os.py` warm pool | `ptc-runtime-python`, `ptc-runtime-node` | Warm worker pool (size 2 to 4, config) in both providers, so neither pays a cold start per program. All `tools.*` calls cross back to the host; no secrets in the worker. |
| `replay.py` abort-and-replay, rollback | session log (`core/session`), `tools/pre-execute`, `interaction` | Pause on an unapproved approval-gated call; resume replays earlier calls from logged `tool/result` events so each MCP call happens exactly once; rollback runs logged pre-edit snapshots in reverse. New durable state is a new `SessionEventMap` member. |
| `context_mgr.py` frozen prefix, epoch masking | `core/system-prompt`, `compaction/compaction-tool-result-pruner`, message projections | Assert one system-prefix hash per session; mask observations older than `keep_recent=4` only on epoch boundaries (`epoch_interval` 6 to 8, config) as a registered message projection so it stays rebuildable from the log; wrap untrusted output in `<untrusted_tool_output handle="...">`. |
| `llm_client.py` | `llm/llm-deepseek`, credentials, settings | DeepSeek only. API key entered in the app. No new adapter. |
| superagent | new `packages/superagent/*` in the `dsh` clone | Move the prototype's source, prompts, skills, locale and panel in as native `dsh` packages under `dsh` rules, ported to 0.2.3-alpha.3, wired into the shipped profiles instead of a bundle patch. GitHub and Feishu sources come along as optional plugins. Map its `002-authorization` allowlist to auto-approval; everything else pauses and shows in its panel (`005-panel`). Watchdog on 60 s worker timeout or `[E_NOOP_LOOP]` triggers rollback. Per-session hardware profile so parallel sessions never run CPU-heavy PASTE together on a CPU-only machine. |

## 6. Agent-loop changes

Epoch masking and `dsh`'s own compaction both rewrite model history. In the HyperPipe profile, masking runs only on epoch boundaries and native compaction runs only when the context limit forces it, so the cached prefix is rewritten as rarely as possible. DeepSeek bills cached-prefix tokens at a lower rate, so this affects cost as well as speed.

None are planned. Every row in section 5 uses a documented extension point (`agent/pre-step`, `agent/assistant-stream`, `tools/*`, message projections, providers). If sPTC needs earlier access to the program than `agent/assistant-stream` chunks give, that is the first candidate for a loop change; it would be listed here and in `docs/architecture.md` before landing.

## 7. Acceptance gates (later, in the app)

Not part of this build. Once the app runs, these are measured in it and reported next to the v0.3 Python numbers, with Python-to-Node differences (for example the 0.022 ms warm dispatch) reported as measured. Then a 10-task bug-fix comparison of stock `dsh` against `dsh` + HyperPipe: pass rate, median wall-clock, total tokens, KV prefix cache hit rate. This build only makes sure each gate is measurable: the counters (`blocked_cpu_paste`, speculation hits, masked observations, system-prefix variants, dispatch time) are recorded.

| Metric | v0.3 Python | Gate |
|---|---|---|
| Warm sandbox dispatch | 0.022 ms | < 2.0 ms |
| 25-file audit fan-out, 109 tools | 70.9 ms, 318 tok (21.29x) | >= 15x faster, >= 99% schema cut |
| Locate to Edit to Verify, `local_cpu` | 126.5 ms (2.28x) | >= 2.0x, `blocked_cpu_paste >= 1` |
| Inline syntax catch | 15.6 ms | catches SyntaxError with 0 extra turns |
| 20-turn context growth | -46.0% | one system-prefix variant per session |
| Snapshot rollback | 0.11 ms | exact pre-edit bytes restored |
| Security and replay suite | 14/14 | exact-once MCP calls across pause and resume |

What this build must pass: `pnpm run build`, plus the `dsh` tests and coverage for each touched package.

## 8. Phases

1. Toolchain and base: Node 24 via nvm, `pnpm install`, `pnpm run build` in `dsh` on a clean tree.
2. Reference: run `test_full_harness_v03.py` in the Python reference, confirm `bwrap` confinement on this machine.
3. Port each row of section 5 in this order: Hashline, MCP gate, context, Python code runner and warm pool, Code Mode router and presentation, speculator, replay. Each lands with tests that mirror the matching v0.3 test cases.
4. Superagent moved in as native packages, ported, and wired to approvals, panel and watchdog.
5. App runs with DeepSeek: the user adds the API key in the app and runs one real task end to end through Code Mode.

Each phase finishes only when its checks pass.

## 9. Layout

```
~/hyperpipe-dsh/
  deepseek-harness/            independent project: dsh 0.2.3-alpha.3 source imported as the first
                               commit of a fresh git history (main only, no upstream remote, source
                               version recorded in IMPORT.md); each new package sits in its native
                               domain group (packages/fs/tool-fs-hashline, packages/ptc-runtime/
                               ptc-runtime-python, ...); the superagent under packages/superagent/
  dsh-superagent-prototype/    superagent clone, read-only source copied in by plan 7
  hyperpipe-mcp3-v0.3/         Python reference, unchanged
  docs/superpowers/specs/      this design
```

## 10. Left to the builder

- Package names and file layout inside `packages/hyperpipe/`, following `dsh` naming (`@deepseek-ai/dsh-<name>`).
- Whether a v0.3 piece becomes a new package or an upgrade inside the native one, where section 5 allows both.
- Config field names and defaults (all v0.3 constants become config, per `dsh` rules, except protocol constants and security invariants).
- Test structure, as long as each v0.3 test case has a TypeScript counterpart.
