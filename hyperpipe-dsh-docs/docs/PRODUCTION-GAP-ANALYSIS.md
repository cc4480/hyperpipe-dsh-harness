# HyperPipe-MCP3 v0.3 — production gap analysis

Workspace: `/home/celos/hyperpipe-dsh`
Blueprint: `~/Downloads/build_agent_master_blueprint_dsh_hyperpipe.md` (§2 seven plugins, §3 wire contracts, §3.3 SuperAgent wiring)

Status legend: **DONE** (implemented and verified), **PARTIAL** (some invariants present, key ones missing), **MISSING** (no implementation in the TS host).

---

## §2 — the seven plugins

| # | Plugin | Status | Evidence | What is actually missing |
|---|---|---|---|---|
| 1 | `hyperpipe-codemode` | **PARTIAL** | `dsh-tool-registry-ptc` freezes the model surface to `search` + `execute` — the 2-tool invariant holds | 3-tier adaptive router (`direct_tool_call` ≤16 tools / `tool_search_only` / `code_mode`) does not exist. No MCP `2026-07-28` bridge: zero hits for `MCP2026` in any package — so `SEP-2243` headers, `SEP-2549` `tools/list` + `ttlMs` fail-closed, `SEP-2322` MRTR pause, the 40k-char → `hdl_<10-hex>` cap, and the `tools/list` description sanitizer are all absent |
| 2 | `hyperpipe-speculator` | **MISSING** | zero hits for `sPTC` in `packages/**/*.ts` | AST DAG parallelizer, streaming partial-tool-call (`sPTC`), CPU-aware `PASTE` gating (`spare_cores < 4`), write-barrier `invalidate_all()`. Nothing exists on the host side |
| 3 | `hyperpipe-hashline` | **PARTIAL** | `fs/tool-fs-hashline/src/edit.ts` has `E_STALE_ANCHOR`; `edit-tool.ts` has `E_NOOP_LOOP` and inline diagnostics | `revert_fn` (sub-5 ms pre-edit byte snapshot) is absent from the TS package — rollback exists only in the Python sidecar. Confirmed by zero grep hits for `revert_fn` under `packages/` |
| 4 | `hyperpipe-sandbox` | **MISSING (integration)** | Python sidecar implements it and passes its suite; `/usr/bin/bwrap` present, so `os_bwrap_unshare_net` confinement is available | No `services/` directory, no Cordis plugin, no host↔worker NDJSON bridge in DSH. `WarmWorkerPool` exists only inside Python |
| 5 | `hyperpipe-replay` | **MISSING** | `hyperpipe_mcp3/replay.py` exists and the suite reports `mcp_exact_once_counts: {pc_search_files: 1, pc_edit_hashline: 1}` | No host plugin; no SuperAgent `002-authorization` → bridge-gate `approved` mapping |
| 6 | `hyperpipe-context` | **MISSING** | zero hits for `keep_recent`/masking under `packages/context/*/src` | Frozen `system_prefix_sha` invariant **and** epoch-based observation masking. This is the only remaining lever on the measured 10.45 s/step |
| 7 | `looped-router` | **OUT OF SCOPE** | — | Excluded by explicit instruction: *"do not use spark"*. The Spark-X2.6-4B routes are forbidden; DeepSeek is the live model |

## §3.3 — SuperAgent integration

| Requirement | Status |
|---|---|
| Per-session hardware profile (`local_cpu` vs `remote_cloud`) | **MISSING** — no detection, and `PASTE` gating depends on it |
| Watchdog: 60 s timeout / `[E_NOOP_LOOP]` → atomic `rollback(execution_id)` | **MISSING** in the host; the primitives exist in Python only |
| Authorization bridge: SuperAgent allowlist → `MCP2026BridgeGate.approved` | **MISSING** (blocked by #1) |

## §4.2 — acceptance gates that cannot currently be measured

The blueprint's numeric gates (`0.022 ms` dispatch, `21.29×` fan-out, `2.28×` locate→edit, `-46.0%` context) were measured by the **Python** harness. Because plugins 1, 2, 4, 5 and 6 have no host implementation, **none of these gates is currently enforced on the DSH side**. The numbers exist as a sidecar claim, not as a live invariant.

## Production-readiness gaps outside the blueprint

1. **No `services/` layout** — the sidecar is unpacked at `hyperpipe-mcp3-v0.3/` with no package boundary, no version pin, no install step.
2. **No CI** — `test_full_harness_v03.py` passes locally (exit 0) but nothing runs it on change; no regression gate exists.
3. **No packaging/distribution** — no container, no `systemd` unit, no reproducible install for the seven plugins.
4. **No observability** — no metrics for dispatch latency, cache-hit ratio, pause counts, rollback counts. Every blueprint gate is a number, and none is exported.
5. **No failure taxonomy at the boundary** — `[E_STALE_ANCHOR]`, `[E_NOOP_LOOP]`, `[E_INVALID_PATCH]` exist; timeout, worker-crash, and confinement-fallback have no codes.
6. **No secret handling policy** — the sidecar runs with a stripped env by design, but there is no documented story for the host's credentials (the DeepAI relay URL and any tokens).

---

## Verified working today

```
python3 test_full_harness_v03.py   → exit 0
  mcp_exact_once_counts: pc_search_files 1, pc_edit_hashline 1
  atomic_rollback_ms: 0.09
which bwrap                        → /usr/bin/bwrap
```

So the sidecar core (hashline, replay exact-once, rollback, sandbox confinement) is real and passing. The gap is **host integration**, not the algorithms.

## Recommended build order

1. **`hyperpipe-context` epoch masking** — the only item that attacks the measured bottleneck (10.45 s/step, and late-session steps are 1.38× slower than early ones). Self-contained in the prompt builder, testable without any other plugin.
2. **`hyperpipe-sandbox` host bridge** — turns the passing Python sidecar into an actual DSH capability; unblocks warm dispatch.
3. **`hyperpipe-codemode` MCP `2026-07-28` bridge** — required before replay/authorization can work, since both depend on `MCP2026BridgeGate`.
4. **`hyperpipe-replay` + SuperAgent authorization** — depends on 3.
5. **`hyperpipe-speculator`** — largest surface, and its `PASTE` gating depends on hardware-profile detection.
6. **Sidecar → `services/` + CI + metrics export** — makes any of the above's gates enforceable.

Item 1 is already the pending task in the plan (`context-epoch-masking`); it is the correct next one to build.
