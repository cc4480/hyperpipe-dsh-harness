# Receipt: sa-sandbox — P1/P4 sandbox confinement + N11

- Tree: tree-a8eedc9a1582cd70; task: p1p4-sandbox. Date: 2026-12-11.
- Result: OK. All changes in assigned scope. No deploy/restart/credentials/commit/push.

## Pre-fix escape reproduction (audit confirmed)

- P1: vm context built like core.mjs execute() (host setTimeout/JSON/Buffer/codemode in context).
  Payload `codemode.call.constructor.constructor("return process")()` returned host process:
  `P1_ESCAPE_RESULT: v22.23.5 pid=211175`.
- P4: parrot Sandbox with throwing upstream; program caught the tool error and ran
  `e.constructor.constructor("return process")()`: `P4_RESULT: true "v22.23.5 pid=211183"`.
  Cause: hostInvoke threw host-realm Error objects into the vm; catchable host objects
  expose the host Function via .constructor.constructor.

## Changes

### P1 — codemode execute runs in a confined child process

- NEW `.mcp-cli-bridge/codemode/exec-child.mjs` (311 lines): disposable executor.
  Program runs in a vm context with ZERO host objects: bridge factory compiled in-context,
  tool args/results cross as JSON strings, failures re-thrown as context-native Errors,
  timers via closure-only host scheduler, in-context Buffer/URL/TextEncoder/URLSearchParams shims.
  codeGeneration strings/wasm disabled. JSON-lines protocol over stdin/stdout only.
- NEW `.mcp-cli-bridge/codemode/confined.mjs` (185 lines): parent side.
  scrubEnv() is an allowlist (PATH/HOME/LANG/LC_ALL/TZ/TMPDIR only; PATH/HOME normalized) —
  no API key, token, or session secret can cross. bwrap jail when available:
  --unshare-all (incl. net), --die-with-parent, --new-session, --cap-drop ALL, read-only
  /usr /bin /lib /lib64 + node dir + single executor file bind, --tmpfs /tmp, --proc, --dev,
  --clearenv + --setenv allowlist. Limits: wall-clock SIGKILL of process group (timeout+2s grace),
  node --max-old-space-size=256 (CODEMODE_EXEC_HEAP_MB), 16MB stdout cap, 8KB stderr cap.
  One-time bwrap probe; missing bwrap or failed probe -> child-only scrub+limits (logged).
- `.mcp-cli-bridge/codemode/core.mjs`: makeSandbox/in-process vm removed; execute() (line 591)
  now calls runConfined with catalogSpec() (line 566) and gateway-side handlers; every tool call
  still passes callTool's scope gate in the gateway. Return shape unchanged
  ({ok, ms, calls, logs, truncated, result}). execute exported for tests (line 749).
  Reachable paths /api/tools, /api/chat codemodeExecuteTool, helperLane, gateway execute all
  funnel through this dispatch -> execute, so all are confined.
- Post-fix smoke: MODE: bwrap; benign program returns 42; all 9 escape routes THREW
  ("Code generation from strings disallowed" / "process is not defined"); no gateway pid,
  no sentinel secret in result or logs.

### P4 — parrot sandbox error path never exposes the host realm

- `parrot/node-kit/gateway/sandbox.mjs`: hostInvoke (line 108) wraps everything in try/catch and
  returns a JSON envelope {ok, valueJson} / {ok:false, error}; in-context invoke (line 30)
  re-throws failures as context-native Errors. No host object is catchable in the program.

### Exec-capable whitelist flags (P1 argument layer)

- Bridge gate already wired (commit 1aa248e): scope.mjs:133-134,198 refuses execEscape for
  binbridge.run_binary / binary-anything.binary_run; verified 20/20 PASS. Whitelist binaries
  kept; dangerous flags blocked (--exec, --eval, --os-*, --file-read/write, gh alias|api|extension,
  nmap --interactive/--script path, soffice macros, convert delegates).
- Gap fixed: parrot NativeRunner had NO exec-escape gate. NEW
  `parrot/node-kit/gateway/exec-escape.mjs` (self-contained mirror, KEEP IN SYNC header);
  `parrot/node-kit/gateway/native.mjs:470` refuses before spawn with audit deny receipt.
- native.mjs:397 runProcess now uses scrubToolEnv(process.env): credential-shaped names
  (KEY|TOKEN|SECRET|PASSWORD|PASSWD|CREDENTIAL|SESSION|AUTH|COOKIE) never reach spawned binaries.

### N11 — helperLane auto-exec

- `ui/src/lib/helperLane.ts`: new isSafeToolId guard (line 194, ^[A-Za-z0-9_][A-Za-z0-9_.-]*$,
  <=200 chars); unsafe pick refuses drafting/execution (line 282). Raw `"${picked}"`
  interpolation replaced with JSON.stringify(picked) in draftUser (line 311) and forcedCode
  (line 333). Auto-exec (tryExecute -> executeCode -> core dispatch execute) now runs in the
  confined child; 0.8B draft code never executes in the UI/gateway realm. Retry flow unchanged.

## Tests (isolated; no live gateway/Next server started)

| Suite | Command | Result |
|---|---|---|
| P1 confinement (NEW) | node --test .mcp-cli-bridge/codemode/test/sandbox-confinement.test.mjs | 9/9 pass |
| P4 + exec-escape (NEW) | node --test parrot/node-kit/gateway/test/sandbox-escape.test.mjs | 24/24 pass |
| parrot security (existing) | node --test parrot/node-kit/gateway/test/security.test.mjs | 19/19 pass |
| bridge exec-escape (existing) | node .mcp-cli-bridge/codemode/test/exec-escape.check.mjs | 20/20 PASS |
| helperLane N11 (NEW) + existing | cd ui && npx vitest run src/lib/helperLane.confinement.test.ts src/lib/helperLane.test.ts | 11/11 pass |
| ui typecheck | cd ui && npx tsc --noEmit | clean (no output) |

- New tests reproduce the audit escapes and assert host process/Function UNREACHABLE
  (escape routes throw; sentinel env values and gateway pid absent from results/logs).
- Child-only fallback proven separately: direct spawn of exec-child.mjs with scrubEnv,
  tool round-trip ok, `typeof process` = undefined inside program.
- Timeout kill proven: hanging program rejected after 1500ms cap.

## Residuals / not checked

1. nsjail absent; bwrap present (/usr/bin/bwrap) and probe-verified on this host, so OS
   confinement is ACTIVE here. On hosts without bwrap or with blocked user namespaces the
   runner falls back to child+scrub+limits and logs it. Install need: bubblewrap (apt
   bubblewrap) on such hosts; no install performed (no escalation).
2. Parrot gateway execute still runs in-process vm (now strict JSON bridge + error envelope).
   P4 leak is closed; full process-level confinement for parrot is a follow-up (its header
   already states vm is not a security boundary for hostile code).
3. API narrowing in codemode execute: Buffer/URL/TextEncoder are in-context shims
   (Buffer: from/alloc/concat/isBuffer/byteLength/toString utf8/base64/hex/latin1; URL: common
   absolute forms + searchParams). Programs needing exotic WHATWG URL semantics or full
   Buffer API must shape values themselves. Host realm purity was chosen over fidelity.
4. scrubToolEnv strips GH_TOKEN etc. from parrot native spawns; gh must use config-file auth.
5. Pre-existing native.mjs quirk (unchanged): queryOnly initializes false for non-empty argv,
   so `nmap --version` is denied by the active-no-target gate (fail-closed).
6. Exec-escape rules now exist in two files (bridge + parrot mirror); keep in sync.
7. Live services not restarted: gateway hot-reloads core.mjs (server.js), UI picks changes on
   next build/restart. Verified in isolation only; live /api/tools and helper lane not exercised.
8. Other agents' concurrent edits visible in git status (opencode-shim, ui/package.json,
   page.tsx, app-remote-access.ts, harness-proxy.cjs, audit_tools.py, schedule.json); not touched.

## Files touched (this agent only)

- Modified: .mcp-cli-bridge/codemode/core.mjs; parrot/node-kit/gateway/sandbox.mjs;
  parrot/node-kit/gateway/native.mjs; ui/src/lib/helperLane.ts.
- Added: .mcp-cli-bridge/codemode/exec-child.mjs; .mcp-cli-bridge/codemode/confined.mjs;
  parrot/node-kit/gateway/exec-escape.mjs;
  .mcp-cli-bridge/codemode/test/sandbox-confinement.test.mjs;
  parrot/node-kit/gateway/test/sandbox-escape.test.mjs;
  ui/src/lib/helperLane.confinement.test.ts; receipts/sa-sandbox.md.
