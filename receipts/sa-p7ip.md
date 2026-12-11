# Receipt: sa-p7ip — P7 (IP part), hardcoded tailnet IP fallback removal

- Tree: tree-a8eedc9a1582cd70 / task: p7-ip
- Agent: sa-p7ip (parent: lead)
- Date: 2026-12-11 (America/Chicago)
- Result: OK

## Facts

1. Removed both hardcoded `100.87.170.35` fallbacks in each scope file.
   - `ui/scripts/harness-proxy.cjs`: old lines 159 and 182 (task cited 106/129 from commit 40da343; the file grew since). Now `const host = upstreamHost();` at line 194 and `const bindHost = upstreamHost();` at line 217.
   - `ui/src/lib/harnessRpc.ts`: old lines 18 and 43. Now `upstreamHost()` at lines 58 and 83.
   - Receipt: `grep -n '100\.87\.170\.35' ui/scripts/harness-proxy.cjs ui/src/lib/harnessRpc.ts` returns no match (exit 1).
2. Added dynamic host derivation, identical logic in both files:
   order = `HARNESS_UPSTREAM_HOST` env override, then this machine's Tailscale
   interface IPv4 in CGNAT 100.64.0.0/10 (interface name `/tailscale/i` preferred,
   any non-internal CGNAT IPv4 as fallback), then safe loopback `127.0.0.1`.
   Re-derived per call; no restart needed to follow interface changes.
   Helpers: `isTailnetIPv4`, `tailscaleHost`, `upstreamHost`
   (harness-proxy.cjs lines 158-191; harnessRpc.ts lines 13-50, exported).
3. Token handling unchanged: `DSH_LAUNCH_TOKEN_FILE` read, 32-char minimum,
   `encodeURIComponent` placement, and scrape-for-token/path logic are byte-identical.
   No token was rotated, printed, or read from a real token file. Tests use a
   synthetic 40-char token only.
4. Testability change in harness-proxy.cjs: `server.listen` now runs only under
   `if (require.main === module)` (line 368) and the file exports the pure helpers
   (line 372). Launch path is unchanged: `ui/scripts/start-standalone.cjs:71` spawns
   it as main. Requiring it in tests binds no port.
5. New tests (vitest include is `src/**/*.test.{ts,tsx}`, so they live in src/lib):
   - `ui/src/lib/harnessRpc.test.ts` — 16 tests.
   - `ui/src/lib/harness-proxy.test.ts` — 17 tests.
   Coverage: CGNAT range boundaries (100.64.0.0 / 100.127.255.255 in; 100.63.x /
   100.128.x out), env precedence, tailscale-name preference, internal/IPv6
   exclusion, loopback default, HARNESS_URL precedence, stable-token URL
   host/port/token, short-token rejection, stale scraped-host replacement,
   last-log-line scrape, default port 3080, and a source regression assertion
   that neither file contains the old IP or any `|| "100.x` literal fallback.
   Tests set `HARNESS_WEB_LOG` to a temp file before module load, so no live log
   is scraped; `/tmp/claude-1000/dsh-web.log` and `/tmp/dsh-web.log` do not exist
   on this host (verified). Env keys saved/restored; temp dirs removed.
6. Commands and results (run from ui/):
   - `node --check scripts/harness-proxy.cjs` -> exit 0 (SYNTAX_OK).
   - `./node_modules/.bin/vitest run src/lib/harnessRpc.test.ts src/lib/harness-proxy.test.ts` -> 2 files, 33 tests passed.
   - `./node_modules/.bin/vitest run` (full) -> 10 files passed, 120 passed | 1 todo.
   - `./node_modules/.bin/tsc --noEmit` -> exit 0, zero errors (whole ui project).
7. Live-derivation evidence (no secrets printed):
   `node -e "const p = require('./ui/scripts/harness-proxy.cjs'); ..."` ->
   derived upstream host `100.87.170.35` (from `tailscale0`, matches `ip -4 addr`),
   and `127.0.0.1` with a non-tailnet fixture. On this host the derived value equals
   the old hardcoded value, so behavior after activation is preserved; if tailscale
   is down the proxy now fails closed on loopback (502) instead of dialing a dead IP.
8. Live proxy NOT restarted, NOT rebuilt: process 223472
   (`node .../ui/scripts/harness-proxy.cjs`) still running, untouched. Lead activates.
9. Read `ui/AGENTS.md` and the installed Next.js guides before writing ui code:
   `node_modules/next/dist/docs/app/guides/testing/vitest.md` and
   `.../guides/environment-variables.md`. Changes are server-side Node logic only;
   no Next.js API surface touched. No upgrade performed (not authorized).
10. Diff stat: harness-proxy.cjs +47/-3 lines region, harnessRpc.ts +44/-2;
    total 86 insertions, 5 deletions across the two scope files. No commit, no push.

## Cause

Commit 40da343 hardcoded the machine's then-current tailnet IP as fallback in four
places (two per file). The IP is machine-specific and goes stale when the tailnet
address changes; derivation from env/interface removes the coupling.

## Not checked

- End-to-end proxy behavior after activation (lead owns restart/rebuild).
- `ui/src/lib/llm-config.test.ts:18` still contains the literal IP in a fixture
  expectation; out of scope (llm-config), left untouched.
- Request-header-based host derivation was considered and not implemented:
  `harnessUrl()` is called without the request in signIn/upgrade paths; env +
  interface + loopback covers the requirement without signature changes.
- Other agents' concurrent files (api routes, app-remote-access.ts, updater,
  core.mjs, opencode-shim, .gitignore): not read for edit, not modified.

## STE report

Result: OK
Facts: Hardcoded IP 100.87.170.35 removed from ui/scripts/harness-proxy.cjs (now upstreamHost() at 194, 217) and ui/src/lib/harnessRpc.ts (now 58, 83). Host derives from HARNESS_UPSTREAM_HOST, then tailscale CGNAT interface, then 127.0.0.1. Token mechanism unchanged; no token printed or rotated. Listen guarded by require.main (line 368); helpers exported (line 372). New tests: ui/src/lib/harnessRpc.test.ts (16), ui/src/lib/harness-proxy.test.ts (17). node --check exit 0. vitest run: 10 files, 120 passed, 1 todo. tsc --noEmit exit 0. Live proxy PID 223472 not restarted; no rebuild; no commit.
Cause: Commit 40da343 hardcoded a machine-specific tailnet IP as fallback.
Not checked: Post-activation end-to-end behavior (lead activates); llm-config.test.ts:18 IP fixture (out of scope).
