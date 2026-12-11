# Receipt — sa-network (contained network N-items + lint)

- Agent: sa-network (delegated by lead)
- Timeline: tree=tree-a8eedc9a1582cd70; tasks=network-hardening
- Date: 2026-12-11 (America/Chicago)
- Result: OK
- Scope honored: only ui/src/lib/app-remote-access.ts, ui/scripts/harness-proxy.cjs, .mcp-cli-bridge/audit_tools.py, ui/package.json (dev script), ui/src/app/page.tsx, ui/scripts/app-gate.cjs (N13). No live restart/rebind, no credentials, no commit/push.

## Changes

### N1 — loopback guard no longer trusts bare XFF + dev binds loopback
- ui/package.json:14 — dev script now `next dev --port 3456 -H 127.0.0.1` (was no -H, bound all interfaces).
- ui/src/lib/app-remote-access.ts:185-210 — isLoopbackRequest() now returns false unless serverBindsLoopbackOnly() is true. New helper serverBindsLoopbackOnly() reads process.env.HOSTNAME: production standalone binds `HOSTNAME || "0.0.0.0"` (next build utils; start-standalone.cjs:45 defaults 127.0.0.1), so unset/non-loopback HOSTNAME in production fails closed (cookie required). Dev unset HOSTNAME is taken as the shipped -H loopback bind. Rationale: Next fills XFF from the socket only when the client sent none (`??=`, base-server.js:620), so a client-supplied XFF survives; address trust is honoured only while the bind is loopback-only, where the sole remote path is app-gate.cjs which overwrites XFF with the real client socket address (proxy:156, handleUpgrade:201-207). Widened bind => XFF spoofable => fail closed.

### N3 — harness-proxy frame-ancestors restricted + Host allowlist
- ui/scripts/harness-proxy.cjs — added `const os`; APP_PORT/FRAME_ANCESTORS = `frame-ancestors 'self' http://127.0.0.1:<APP_PORT> http://localhost:<APP_PORT>` (replaces `frame-ancestors *`). relax() now replaces/appends FRAME_ANCESTORS in CSP and CSP-Report-Only, and guarantees a frame-ancestors directive even if upstream sent no CSP; still strips X-Frame-Options and Set-Cookie.
- Added ALLOWED_HOSTNAMES (127.0.0.1, localhost, ::1, configured HOST; wildcard bind => machine addresses only), splitHost(), isAllowedHost() (hostname allowlist + port must equal PORT), refuse403(). Host check runs FIRST in the HTTP handler (292-296) and the upgrade handler (308-311), before isAuthenticated/signIn. Stops DNS-rebinding (attacker.com -> 127.0.0.1) and cross-origin framing of the signed-in harness.

### N9 — audit_tools.py probe loop bounded
- .mcp-cli-bridge/audit_tools.py:3 — imports add queue, signal, threading.
- Probe loop rewritten: Popen uses stderr=PIPE + start_new_session=True; stdout/stderr pumped on daemon threads into a queue; main loop waits with queue.get(timeout=remaining) against a 40 s deadline (the old blocking readline() ran past the deadline and hung on a silent server). finally: os.killpg(SIGKILL) of the whole group + p.wait(timeout=5) + close streams (was p.kill() with no wait/tree-kill). On failure a bounded stderr tail is added to the result; success output shape unchanged.

### N13 — app-gate bind configurable, safer default (source only)
- ui/scripts/app-gate.cjs:218-241 — added isTailnetIPv4() (CGNAT 100.64.0.0/10). Default bind is now Tailscale-only instead of EVERY non-loopback IPv4 (drops plain-LAN exposure). APP_GATE_HOSTS (comma-separated addresses) overrides the bind list. Header comment updated. The live gate was NOT rebound or restarted; it keeps its current LAN+tailnet bind until the owner restarts it.

### Lint — page.tsx set-state-in-effect error fixed
- ui/src/app/page.tsx — removed the `useEffect(() => { if (view === "chat") setRight(true); }, [view])` (was line 179). setRight(true) moved into handleAskAgent and handleOpenChat, the only deck->chat entry points (ImmersiveCommandDeck renders only when view==="deck", page.tsx:251-252). Behavior preserved: guide dock opens on chat entry; closing it inside chat sticks until re-entry. Warnings left untouched.

## Test results (receipts)
- ui vitest: `cd ui && npx vitest run` -> Test Files 7 passed (7); Tests 83 passed | 1 todo (84); EXIT=0.
- eslint (changed files): `cd ui && npx eslint src/app/page.tsx src/lib/app-remote-access.ts scripts/harness-proxy.cjs scripts/app-gate.cjs` -> EXIT=0; --format json shows errors=0 warnings=0 for each of the 4 files. The page.tsx:179 set-state-in-effect error is gone.
- bridge tests: `python3 .mcp-cli-bridge/test_server.py` -> Ran 21 tests, OK, EXIT=0.
- syntax: `node --check scripts/harness-proxy.cjs` and `node --check scripts/app-gate.cjs` -> OK. `python3 -m py_compile .mcp-cli-bridge/audit_tools.py` -> OK.
- N1 functional (real module transpiled via esbuild): 12/12 truth-table cases PASS. Spoof case production+HOSTNAME=0.0.0.0+XFF=127.0.0.1 -> false (fail closed); production+HOSTNAME unset+XFF=127.0.0.1 -> false; loopback bind + local XFF -> true; remote XFF via gate -> false.
- N3 functional (real function bodies extracted, no server run): Host allowlist 9/9 PASS (attacker.com:3457 -> false, wrong port -> false, loopback names -> true); relax 4/4 PASS (replace/append/add-when-none/report-only); N13 isTailnetIPv4 8/8 PASS (100.87.170.35 true, 192.168.1.100 false, 100.128.0.1 false).
- N9 functional (real child processes, not live MCP servers): silent child bounded at 2.00 s (deadline enforced, no hang); responsive child parsed tools/list; early-exit child EOF in 0.02 s. No orphan processes left (killpg+wait verified).

## Residuals / Not checked
- Source-only: live app-gate and harness-proxy were NOT restarted/rebound; they keep old behavior until the owner rebuilds/restarts. N13 default change (Tailscale-only) takes effect on next start; plain-LAN pairing then needs APP_GATE_HOSTS.
- N1 residual: a manual `next dev` without `-H` (bypassing the shipped script) binds 0.0.0.0 with HOSTNAME unset in dev, which the helper treats as loopback. The shipped dev script now pins -H 127.0.0.1.
- OUT OF SCOPE, not changed: ui/src/app/api/remote-access/route.ts:20-24 has its own duplicate XFF-only isLoopback(). It is covered by the same loopback-bind + gate-overwrite topology, but its owner should unify it with the lib helper.
- Did not run full audit_tools.py (it spawns live MCP servers — forbidden); probe loop verified in isolation instead.
- Did not run next build / full project tsc; eslint + esbuild transpile + vitest cover the changed files.
- Other modified files in git status (codemode/core.mjs, helperLane.ts, opencode-shim/*, parrot/*, .dsh-standalone/.../schedule.json) belong to concurrent agents; not touched.

Cause: NONE (all assigned items fixed and verified).
