# Receipt: openui-secure (M1 OpenUI telemetry + H2 lane gate)

- Agent: openui-secure (delegated by lead). Date: 2026-12-11 (America/Chicago).
- Assignment IDs: tree=tree-bfaa1632743e656a; tasks=m1-openui, h2-lane-gate.
- Note: session context named tree-a8eedc9a1582cd70; the assignment IDs above are used per instruction.
- Scope honored: edits only under openui-standalone/examples/app-frameworks/svelte/** plus this receipt. No edits to ste-compressor, opencode-shim, ste-converter, packages/web/tool-web, super-anything. No restart, no credential change, no commit/push, no live server.

## M1 — Result: OK, already-stripped. No bundle change was needed.

Installed bundle: /home/celos/Desktop/hyperpipe-dsh-app/hyperpipe-dsh-harness/apps/web/public/openui/openui-bundle.min.js (1,972,903 bytes, 4,660 lines, mtime 2026-12-11 03:42:00 -0600).

### Grep evidence (case-insensitive occurrence counts, `grep -o -i -E <pattern> <bundle> | wc -l`)

| Pattern | Count |
|---|---|
| posthog | 0 |
| phc_ | 0 |
| i\.posthog\.com | 0 |
| app\.posthog / us\.posthog / eu\.posthog | 0 / 0 / 0 |
| beacon | 0 |
| analytics | 0 |
| amplitude | 2 (benign) |
| mixpanel | 0 |
| sentry | 0 |
| segment | 105 (benign) |
| telemetry | 2 (inert scaffolding) |
| sendBeacon | 0 |
| EventSource | 0 |

String searches with node indexOf: `cloudfront`, `<redacted-host-id>`, `capture/`, `OPENUI_POSTHOG`, `DO_NOT_TRACK`, `OPENUI_TELEMETRY_DISABLED`, `OPENUI_RUNTIME_TELEMETRY_ENABLED`, `phc_` — all NOT FOUND in the installed bundle.

HTTPS host inventory (`grep -o -E 'https://[a-zA-Z0-9.-]+'`): svelte.dev (14), github.com (4), chartjs.org (2), zod.dev, youtube-nocookie.com, mapbox.com, maptalks.org, json-schema.org, example.com, carto.com (1 each). All are library/doc references. No telemetry endpoint.

### Why the 2 telemetry / 2 amplitude / 105 segment hits are benign

- telemetry @144328: `Symbol.for("@openuidev/lang-core/telemetry/v1")` (runtime-id holder). telemetry @147411: `telemetry_schema_version:1` field in an event builder. No key, no host.
- The sender `JK` (@146184) does `fetch(n.captureUrl, { body: { api_key: n.apiKey, ... } })` where `n = lj(r.env)`. The resolver is stubbed at @47614: `const lj=function(){return{apiKey:"",captureUrl:""}},uj=function(){return!1},cj=0;` — empty key, empty URL, timeout 0. The enablement stub `uj` returns false, so init `tQ` always aborts (`!uj(t)` branch). A browser guard (`GK`/`WK`: window+document) also aborts init. Triple-inert.
- amplitude: `zigzagAmplitude` (ECharts rough-style option) and `amplitude` in an SVG attribute allowlist.
- segment: ECharts/zrender `segmentIgnoreThreshold` and path `segments` geometry.
- XMLHttpRequest @1426258: zrender asset loader (`open("get", e.url)`). new Image @203444 / @1594597: zrender loadImage / echarts-gl texture. WebSocket @144959: `WebSocketPair` edge-runtime detection, not a socket. No beacon sink.

### Strip mechanism and integrity

- Build pipeline: openui-standalone/examples/app-frameworks/svelte/build-openui-bundle.sh + vite.bundle.config.ts. The `stripTelemetry()` plugin (vite.bundle.config.ts:13, audit U4) replaces the telemetry exports of `lang-core/dist/shared-*.mjs` when the chunk contains `phc_` (line 27); `getPostHogConfig` stub at line 18. It throws on any unmapped/unknown export, so a future upstream drift fails the build instead of leaking.
- Upstream pinned dep still carries the real values: node_modules/@openuidev/lang-core/dist/shared-tgSjXCMf.mjs contains `phc_<REDACTED>` (1 hit) and `https://<redacted-beacon-host>`. The workspace source packages/lang-core/src/telemetry/shared.ts also exports POSTHOG_KEY/POSTHOG_HOST. Neither reaches the installed bundle (0 hits above).
- sha256 installed == recorded build output (dist-openui-bundle, built 03:42):
  - openui-bundle.min.js: aeac49fec04fd1a1bc5e77324d08105fd162d791d7b1b81374fee4786f723bea (both copies)
  - openui-styles.css == example-svelte.css: 04822dba6ce279f1304e39b7179da38746704b23ddc020d5728a5498a3fd417e (both copies)
- Installed files were NOT modified by this task (mtime still 2026-12-11 03:42). No rebuild was required; M1 closed as already-stripped.

## H2 — Result: OK. Env-gated shared-token auth added to the harness chat lane.

### Changes (all under openui-standalone/examples/app-frameworks/svelte)

1. NEW src/lib/server/laneAuth.ts (46 lines):
   - `bearerAuthorized(header, expected)` (line 10): mirrors opencode-shim/shim-lib.mjs:339-352 (audit M3). Regex `/^Bearer\s+(.+)$/i` on trimmed header; constant-time compare via sha256 digests + timingSafeEqual; empty expected always false (helper never fails open).
   - `harnessTokenGate(header, token)` (line 30): token unset/empty -> `{ ok: true }` (fail-open); token seated + match -> ok; mismatch/missing -> 401 JSON Response.
2. src/routes/api/chat/+server.ts:
   - line 27: `import { harnessTokenGate } from "$lib/server/laneAuth";`
   - lines 405-413: startup warn once when `env.OPENUI_LANE_TOKEN` is unset (mirrors shim.mjs:79-86 startup log): `[harness] OPENUI_LANE_TOKEN is not set — harness lane bearer auth is fail-open. ...`
   - lines 437-440: inside `if (requested === "harness")`, AFTER the existing OPENUI_ENABLE_HARNESS default-deny 403 gate (lines 427-436, unchanged): `const gate = harnessTokenGate(request.headers.get("authorization"), env.OPENUI_LANE_TOKEN); if (!gate.ok) return gate.response;`
3. NEW tests/laneAuth.test.mjs (88 lines, 15 tests; node:test + node:assert/strict, mirrors shim-lib.test.mjs style).
4. package.json line 10: `"test:lane": "node --experimental-strip-types --test tests/laneAuth.test.mjs"`.

### Behavior

- OPENUI_LANE_TOKEN set: harness-lane POST (model="harness") requires `Authorization: Bearer <token>`; wrong/missing/non-Bearer -> 401 JSON. Constant-time compare; token length not leaked.
- OPENUI_LANE_TOKEN unset or empty: fail-open + one console.warn at module load (per process), exactly the shim M3 policy.
- Existing OPENUI_ENABLE_HARNESS=1 default-deny gate unchanged (403 when disabled). Non-harness lanes unchanged. No client-side change; studio iframe is disabled in the profile, so no integration surface was altered. Token is read from `$env/dynamic/private` (server-only); never exposed to the browser.

### Test results

- `node --experimental-strip-types --test tests/laneAuth.test.mjs` (node v22.23.5): tests 15, pass 15, fail 0.
- `npm run test:lane`: tests 15, pass 15, fail 0.
- `npm run verify` (svelte-kit sync && vite build, node v24.22.3): `✓ built in 16.99s`, exit 0. Compiled endpoint .svelte-kit/output/server/entries/endpoints/api/chat/_server.ts.js (158.22 kB) contains OPENUI_LANE_TOKEN (4 hits) and the fail-open warn string. adapter-auto printed its usual "Could not detect a supported production environment" notice (expected on this box; not an error).
- Coverage: exact/case-insensitive/whitespace Bearer match; wrong, prefix, extended tokens; length mismatch (no throw); null/undefined/non-string header; empty expected; Basic/bare/empty schemes; gate fail-open (unset and empty); gate pass; gate 401 (wrong token, missing header, Basic scheme) with JSON body and content-type.

## Residuals / not checked

- Upstream lang-core (pinned dist in node_modules and workspace src/telemetry/shared.ts) still embeds the PostHog key/host. Any future bundle rebuild MUST keep stripTelemetry() in vite.bundle.config.ts; the plugin fails the build on export-map drift. Not removed upstream (out of M1 scope; installed bundle is clean).
- Inert telemetry scaffolding (event builder + empty-config sender) remains in the bundle; browser-guarded and stub-disabled. No key or beacon host remains.
- lang-core src/postinstall.ts install-time telemetry exists in source; it is not part of the installed bundle; not touched.
- Runtime enforcement was not exercised against a live server (no restart allowed). Verified by unit tests + production build only.
- Bundle rebuild reproducibility was not re-run (not required; installed bytes match the recorded 03:42 build output).
- OPENUI_LANE_TOKEN is not seated in any service env by this task (no credential changes). Until the operator seats it, the harness lane stays fail-open by design; it also remains default-deny unless OPENUI_ENABLE_HARNESS=1.
- No git commit/push/stash; no systemd/service restart; no files edited outside the assigned scope (this receipt excepted, as assigned).
