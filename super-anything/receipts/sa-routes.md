# Receipt — sa-routes (N2 + N4 + XFF)

Tree: tree-a8eedc9a1582cd70 · Tasks: n2-n4-xff · Agent: sa-routes · Date: 2026-12-11 (America/Chicago)

Result: OK

## Facts

### N2 — shared in-handler auth guard (defense-in-depth)
- The shared decision helper already existed: `isAuthorizedApiRequest` (ui/src/lib/app-remote-access.ts:217) = loopback-only-bind XFF check OR gate-paired session cookie (HMAC + live store record, mirrors scripts/app-gate.cjs hasValidSession).
- Added one shared refusal helper `unauthorizedApiResponse()` at ui/src/lib/app-remote-access.ts:229 → 401 `{ error: "unauthorized" }`, `cache-control: no-store`.
- Applied `if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();` as the first statement of every handler in the 16 previously unguarded route modules:
  - chat/route.ts:25 (POST)
  - superagent/route.ts:89,108 (GET, POST)
  - autonomy/route.ts:33,42 (GET, POST)
  - harness-link/route.ts:98 (GET)
  - harness/export/route.ts:50 (in `handle`, covers GET + HEAD)
  - harness/studio-session/route.ts:17 (GET)
  - threads/route.ts:11,29 · threads/[id]/route.ts:15,48 · threads/[id]/messages/route.ts:11,19
  - artifacts/route.ts:14 · artifacts/[id]/route.ts:11,20,38
  - token-runs/route.ts:44,50,66 (GET, POST, DELETE)
  - hyperpipe/route.ts:12 · selfcheck/route.ts:69 · status/route.ts:37 (GET)
  - workspaces/route.ts:13 (GET; POST was already guarded by the helper lane) — added for consistency, read exposes home dir + workspace paths.
- Fail-safe semantics preserved: loopback callers pass (Next sets x-forwarded-for from the socket; standalone pins HOSTNAME=127.0.0.1 at scripts/start-standalone.cjs:45; dev script pins -H 127.0.0.1); paired LAN/tailnet callers pass via the `anything-session` cookie; unpaired LAN/tailnet and widened-bind spoofed-loopback claims get 401. No handler logic, status codes, or response shapes changed beyond the new 401 branch.
- No server-side internal fetches of these APIs exist (only browser-side fetches in src/lib/streamMeasure.ts:169 and src/lib/liveTokens.ts:205, which carry cookies/XFF), so no local flow breaks.

### N4 — harness-link token exposure removed
- Client flow investigated first: repo-wide search found NO live consumer of /api/harness-link (matches only in build logs, AUDIT docs, .env.example, tsconfig.tsbuildinfo). The UI reaches the harness via /api/harness/rpc and harness-proxy, not via this endpoint.
- ui/src/app/api/harness-link/route.ts rewritten: the per-launch `?token=` is stripped from every returned URL (env override and log-scraped alike); `tokened` is now always false; response shape `{ url, tokened, links, target }` kept.
- Added host validation for scraped log lines (`isOwnHost`): only loopback or an address of this machine (incl. tailnet interface) is accepted, so a planted world-writable log line cannot redirect the link to an attacker host (worst case: wrong local port = DoS). Env override stays owner-trusted (token still stripped).
- Feature impact: none live (no consumer). First-time harness sign-in remains on the owner's desktop channel (`dsh web` output); users who already visited the tokened URL keep the signed cookie. Proposal if a remote first-time sign-in deep link is ever needed: mint a short-lived one-use ticket server-side instead of returning the raw launch token.

### XFF — single source of loopback truth
- Removed the duplicate `isLoopback` in ui/src/app/api/remote-access/route.ts (was lines 20-24); POST/GET/DELETE now call the lib helper `isLoopbackRequest` (ui/src/lib/app-remote-access.ts:185) at remote-access/route.ts:44,67,73.
- Pairing stays LOOPBACK-ONLY (403 policy unchanged); paired phones still cannot mint links. Behavior delta: loopback XFF is honoured only while the app server bind is loopback-only (fail-closed when HOSTNAME is widened) — matches AUDIT N1 and the guarded routes.

### Tests (run in isolation, no rebuild, no restart)
- New suite ui/src/app/api/auth-guard.test.ts: 40 tests — lib decision matrix (loopback/LAN/tailnet, paired cookie, expired session, tampered signature, missing secret, widened bind, unset HOSTNAME dev/prod, missing XFF, first-XFF-entry), 401 matrix over every guarded handler, loopback+paired pass-through, remote-access 403 policy incl. widened-bind fail-closed, harness-link token stripping + planted-log rejection, and a coverage scan asserting every api route.ts carries the shared guard.
- Updated ui/src/app/api/chat/route.test.ts: requests now carry socket-style `x-forwarded-for: 127.0.0.1`; added 2 refusal tests (LAN 401 before graph creation; missing XFF 401).
- `cd ui && ./node_modules/.bin/vitest run` → Test Files 11 passed (11); Tests 170 passed | 1 todo (171) (todo pre-existing).
- `cd ui && ./node_modules/.bin/tsc --noEmit` → exit 0.
- All test secret/session material is created in fresh mkdtemp dirs; no real credential touched, printed, or rotated.

### Changed files (git status, all in assigned scope)
- ui/src/lib/app-remote-access.ts (+12 lines: shared 401 helper)
- 18 route files under ui/src/app/api/** (15 guarded + workspaces GET + remote-access XFF + harness-link rewrite)
- ui/src/app/api/chat/route.test.ts (adapted + 2 new tests)
- ui/src/app/api/auth-guard.test.ts (new)

## Proposals (not implemented, design-dependent)
1. studio-session GET→POST (AUDIT-FOLLOWUP.md:52): NOT done — 6 client components GET it (SessionToolsPanel.tsx:56, workspace-host/binding.tsx:444, useStudioSession.ts:51, SeatStrip.tsx:230, TokenMeter.tsx:93, SubagentDock.tsx:214); method change would break them and components are outside this scope. The GET is now guarded; it only materializes a session for a thread that already has a user message. Recommend a coordinated follow-up if the lead wants POST.
2. harness-link remote first-time sign-in: one-use short-lived ticket flow (see N4 above) if the feature is ever wired to a client.

Cause: NONE

Not checked:
- Live rebuild/restart and browser E2E on the running GUI (lead activates; instructed not to rebuild standalone or restart).
- harness-proxy.cjs / harnessRpc.ts log-scraping hardening (owned by sa-p7ip).
- External consumers outside this repo of /api/harness-link (none found in repo; endpoint kept, shape preserved).
- Manual `next dev` without `-H 127.0.0.1` residual (documented in lib comment; unchanged by this work).
