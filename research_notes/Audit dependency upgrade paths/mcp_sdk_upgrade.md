# @modelcontextprotocol/sdk Upgrade Path (state as of 2026-12-04)

Scope: upgrade from resolved 1.30.0 to a fixed version, and the effect on transitive deps fast-uri, proxy-addr, body-parser, hono. Research used ~16 tool calls. Items marked UNVERIFIED were not confirmed from a primary source.

Caveat on sourcing: the GitHub Security Advisory pages and npm registry JSON were fetched directly (primary). Hono, fast-uri and the GHSA ID mapping came from secondary trackers (Snyk, Corgea, GitLab mirror, osv.dev mirrors) and are marked as such.

## 1. Which SDK version fixes each advisory; latest 1.x

### Takeaway
Minimum version that clears all three SDK advisories in the question is **1.32.0**. The current 1.x dist-tag `latest` is **1.32.2**. The GitHub Releases page shows **2.4.0** as the newest release, but that is the separate 2.x split (see section 2), not a 1.x upgrade.

### Cited Findings
- GHSA-22jm-h49p-29qw (experimental tasks not tied to session; CVE-2026-111767, CVSS 8.6, published Oct 2, 2026): affects >=1.24.0 <1.32.0, patched **1.32.0**. Only HTTP servers passing `taskStore` to `McpServer`/`Server` are affected. — [GitHub advisory](https://github.com/modelcontextprotocol/typescript-sdk/security/advisories/GHSA-22jm-h49p-29qw)
- GHSA-f897-62hf-6gxq (no body-size / JSON-RPC batch-length limits; published Oct 15, 2026, CVSS 7.5): sdk affected >=1.10.0 <1.30.1, patched **1.30.1**. Fix adds 4 MiB body limit (HTTP 413) and 100-message batch limit (HTTP 400); configurable via `maxRequestBodySize`. — [GitHub advisory](https://github.com/modelcontextprotocol/typescript-sdk/security/advisories/GHSA-f897-62hf-6gxq)
- GHSA-46jr-4wx8-v453 / CVE-2026-111768 (one request within 4 MiB can OOM during validation; published Oct 15, 2026, CVSS 7.5): sdk affected 1.3.0 through 1.31.0, patched **1.32.0**. Upgrading alone is not sufficient: the advisory says to also set `maxToolInputElements` (off by default) and lower `maxRequestBodySize`. — [GitHub advisory](https://github.com/modelcontextprotocol/typescript-sdk/security/advisories/GHSA-46jr-4wx8-v453)
- GHSA-6qxp-vccf-f47h / CVE-2026-104850 (OAuth client sends credentials to a server-chosen authorization server; published Sep 30, 2026, CVSS 7.5): sdk affected 1.12.0 through 1.30.1, patched **1.31.0**. Stdio clients not affected. Client package `@modelcontextprotocol/client` 2.0.0–2.1.0 patched in 2.2.0. — [GitHub advisory](https://github.com/modelcontextprotocol/typescript-sdk/security/advisories/GHSA-6qxp-vccf-f47h)
- Other SDK advisories on the org advisory list (not in the question, relevant to a 1.32.x target): GHSA-jm63-cq47-j5jp (shared transport/server instances cross-deliver HTTP client messages, Oct 15, 2026); GHSA-6prh-2h8m-c8cw (cross-origin redirects re-send headers/bodies; per a secondary write-up fixed in 1.32.0, client 2.3.0); GHSA-rvq5-wwqv-78pq (server bearer auth accepts tokens issued for another service, Oct 5, 2026; secondary write-up says affects 1.6.0–1.31.0, fixed 1.32.0); GHSA-345p-7cg4-v4c7 (cross-client leak, fixed 1.26.0); GHSA-cqwc-fm46-7fff (UriTemplate ReDoS, Jan 2026, fixed 1.25.2 per secondary); GHSA-w48q-cv73-mx4w (DNS rebinding protection off by default on localhost, Dec 2, 2025). Source list: [advisories index](https://github.com/modelcontextprotocol/typescript-sdk/security/advisories). Fixed versions for these other than the ones above are UNVERIFIED (taken from search summaries, not advisory pages).
- npm `latest` dist-tag = **1.32.2**. Node engines `>=18`. — [npm registry 1.32.2 metadata](https://registry.npmjs.org/@modelcontextprotocol/sdk/1.32.2); dist-tag from [npm registry root](https://registry.npmjs.org/@modelcontextprotocol/sdk)
- Release list: 1.32.1 and 2.3.1 dated Oct 5; 1.32.2 and 2.4.0 dated Oct 23 (exact year not shown on page; the page is a secondary mirror of the release list). — [GitHub releases](https://github.com/modelcontextprotocol/typescript-sdk/releases)
- GHSA-mrv2-3pqr-j5jr: **not found** in any search result or in the org advisory list. UNVERIFIED / could not identify. Treat as a missing ID; ask the requester for its source.
- GHSA-3gg2-335m-rxc6: not found in search; a secondary tracker maps the hono css-helper HTML injection to CVE-2026-126359 (see section 4), and the ID was not confirmed against the GitHub advisory page. Mapping is UNVERIFIED.

### Inferences
- A pin of `@modelcontextprotocol/sdk >=1.32.0 <2` (or `^1.32.2`) clears all three named SDK advisories. Keeping `<2` avoids the 2.x package split.
- Because GHSA-46jr requires config changes (`maxToolInputElements`, `maxRequestBodySize`), an SDK bump alone does not finish that advisory.

### Gaps
- No primary-source list of every 1.x patch between 1.30.0 and 1.32.2 was retrieved; the GitHub releases page was only the first page.
- Whether a release newer than 1.32.2 on the 1.x line exists as of 2026-12-04 was not confirmed beyond the npm `latest` tag.

## 2. Breaking / API changes, 1.30.0 to latest 1.x (and to 2.x)

### Takeaway
Only the new options are confirmed from primary advisories (`maxRequestBodySize`, `maxToolInputElements`). The full 1.30.0 to 1.32.2 changelog was NOT retrieved, so breaking changes in transports, tool/resource registration, zod or express/hono usage are UNVERIFIED for 1.x.

### Cited Findings
- 1.30.1 and 1.32.0 add body-size and tool-input-count limits; defaults change server behavior (bodies >4 MiB get 413; batches >100 get 400). — [GHSA-f897](https://github.com/modelcontextprotocol/typescript-sdk/security/advisories/GHSA-f897-62hf-6gxq), [GHSA-46jr](https://github.com/modelcontextprotocol/typescript-sdk/security/advisories/GHSA-46jr-4wx8-v453)
- Experimental tasks: GHSA-22jm advisory recommends stopping use of experimental tasks (deprecated) or creating one `InMemoryTaskStore` per session. — [GHSA-22jm](https://github.com/modelcontextprotocol/typescript-sdk/security/advisories/GHSA-22jm-h49p-29qw)
- 2.x line (release notes, GitHub 2.4.0 entry): the 2.x packages are split (`@modelcontextprotocol/client`, `/server`, `/node`, `/core`, `/codemod`, `/hono`). Breaking notes for 2.4.0: `x-mcp-header` on `number` params is rejected under the 2026-07-28 spec (use `z.int()`); `z.object(...).meta({id})` output schemas are no longer wrapped in `{ result }` on 2025-11-25 connections; bundled Ajv (fast-uri 3.1.8) rejects `$id`/`$ref` with invalid URI schemes. — [GitHub releases](https://github.com/modelcontextprotocol/typescript-sdk/releases) (secondary read of page)
- The 2.x package split means a move to 2.x is a migration, not a patch bump. The 2.x client package is named in the GHSA-6qxp advisory. — [GHSA-6qxp](https://github.com/modelcontextprotocol/typescript-sdk/security/advisories/GHSA-6qxp-vccf-f47h)
- Peer dependency: 1.30.0, 1.30.1, 1.31.0 and 1.32.2 all declare `zod` as a required peer `^3.25 || ^4.0`, optional peer `@cfworker/json-schema ^4.1.1`. zod 4.4.3 satisfies the range. — npm metadata for [1.30.0](https://registry.npmjs.org/@modelcontextprotocol/sdk/1.30.0), [1.30.1](https://registry.npmjs.org/@modelcontextprotocol/sdk/1.30.1), [1.31.0](https://registry.npmjs.org/@modelcontextprotocol/sdk/1.31.0), [1.32.2](https://registry.npmjs.org/@modelcontextprotocol/sdk/1.32.2)

### Inferences
- The peer range did not change across 1.30.0–1.32.2 (same string in all four fetched manifests), so zod 4.4.3 is not a blocker for an SDK bump.

### Gaps
- Transport, tool/resource registration and express/hono API changes across 1.30.0 to 1.32.x: UNVERIFIED. Requires reading CHANGELOG.md in the repo at tags v1.30.1, v1.31.0, v1.32.0, v1.32.2 (not fetched).

## 3. Transitive dependencies: express, proxy-addr, body-parser, hono, fast-uri

### Takeaway
The SDK pulls in **express ^5.2.1** and **hono ^4.11.4** directly. It does NOT list `proxy-addr`, `body-parser` or `fast-uri` as direct dependencies. They arrive transitively (express 5 for proxy-addr and body-parser; ajv 8 for fast-uri). Their resolved versions are UNVERIFIED because the lockfile was not checked.

### Cited Findings
- Direct deps for 1.30.0, 1.30.1, 1.31.0 and 1.32.2 are identical in range: `express ^5.2.1`, `hono ^4.11.4`, `@hono/node-server ^1.19.9 || ^2.0.5`, `ajv ^8.17.1`, `ajv-formats ^3.0.1`, `raw-body ^3.0.0`, `express-rate-limit ^8.2.1`, `cors ^2.8.5`, `jose ^6.1.3`, plus others. 1.31.0 metadata includes an `overrides` field pinning `qs` to `6.14.1`. — [1.32.2](https://registry.npmjs.org/@modelcontextprotocol/sdk/1.32.2), [1.30.0](https://registry.npmjs.org/@modelcontextprotocol/sdk/1.30.0), [1.31.0](https://registry.npmjs.org/@modelcontextprotocol/sdk/1.31.0), [1.30.1](https://registry.npmjs.org/@modelcontextprotocol/sdk/1.30.1)
- Because the SDK's dependency ranges do not change between 1.30.1 and 1.32.2, an SDK bump alone will not change the `express ^5.2.1` or `hono ^4.11.4` range. Whether the lockfile resolves newer hono/express depends on the existing lock entry.
- **hono css-helper HTML injection** (secondary sources): GHSA-3gg2-335m-rxc6 is mapped to CVE-2026-126359. Affected 3.12.0 through 4.13.15; fixed in **4.13.16**. The `css` helper escapes `</` only within single interpolated values, so `<` adjacent to an untrusted `/`-leading value can form a closing `</style>`. — [Snyk](https://security.snyk.io/vuln/SNYK-JS-HONO-22549652), [Corgea](https://corgea.com/advisories/vulnerabilities/CVE-2026-126359), [Rapid7](https://www.rapid7.com/db/vulnerabilities/cve-2026-126359/). Mapping of GHSA-3gg2 to this CVE is UNVERIFIED on the GitHub page. Separate hono advisory CVE-2026-59895 (GHSA-w62v-xxxg-mg59, `cx()` XSS) is fixed in 4.12.27. — [search summary](https://feedly.com/cve/CVE-2026-59895)
- **fast-uri host confusion / SSRF** (secondary sources): GHSA-58mr-gqgx-xq4g / CVE-2026-84394: unclosed bracket in authority lets `parse().host` differ from the host an HTTP client connects to. Fixed in fast-uri **2.4.6, 3.1.7, 4.1.4**. — [osv.dev](https://osv.dev/GHSA-58mr-gqgx-xq4g), [Corgea](https://corgea.com/advisories/vulnerabilities/CVE-2026-84394). A second advisory, CVE-2026-110180 (affects >=3.1.3 <=3.1.8, host rewrite of HTTP-family URLs), is fixed in **3.1.9** — [GitLab advisory](https://advisories.gitlab.com/npm/fast-uri/CVE-2026-110180/). So for fast-uri 3.x, **3.1.9** is the safer floor. The user's GHSA-mrv2 ID was not matched to either.
- The SDK 2.4.0 release notes state the bundled Ajv uses fast-uri 3.1.8 (2.x line, not 1.x). — [GitHub releases](https://github.com/modelcontextprotocol/typescript-sdk/releases)
- proxy-addr critical IP spoofing (<2.0.8) and body-parser DoS (>=2.0.0 <2.4.0): no search or primary fetch was run; **UNVERIFIED**. Expectation (UNVERIFIED): these come through express 5 (proxy-addr ^2, body-parser ^2), so an SDK bump does not change them unless the lockfile moves express or the dep.

### Inferences
- The SDK does not pin fast-uri, proxy-addr or body-parser, so none of them is fixed by the SDK bump itself. Each needs either a lockfile update that resolves a fixed version, or a pnpm `overrides` entry.
- hono (4.13.16+) and fast-uri (3.1.9+) are the two advisories that would need pnpm overrides if the lockfile resolves older versions, since the SDK range `hono ^4.11.4` allows the vulnerable 4.13.15 and fast-uri is transitive via ajv.
- proxy-addr and body-parser: classification (SDK bump vs override) cannot be decided without the resolved tree. Plan an override check with `pnpm why proxy-addr` and `pnpm why body-parser`.

### Gaps
- proxy-addr advisory ID, fixed version and dependency path: not searched.
- body-parser DoS advisory ID, fixed version and dependency path: not searched.
- Resolved versions of fast-uri, hono, body-parser, proxy-addr in the repo lockfile: not checked (no repo lockfile access in this task).

## 4. Are the SDK's own peer/dependency declarations a problem? (@openuidev/lang-core)

### Takeaway
The SDK itself declares `zod` as a peer `^3.25 || ^4.0`, which is a bounded range. The claim that `@openuidev/lang-core` declares `@modelcontextprotocol/sdk` as `>=1.0.0` was NOT verified (repo not inspected in this session).

### Cited Findings
- SDK peer for zod is bounded (see section 2). — npm metadata links above.
- `@openuidev/lang-core` peer range: UNVERIFIED (not checked).

### Inferences
- Recommended range for a library peer on the SDK: `>=1.32.0 <2`. This excludes the vulnerable 1.30.x and 1.31.x lines and avoids the 2.x package split, which has a different package layout. Use `^1.32.2` for an application dependency.

### Gaps
- Confirm lang-core's peer line and whether 2.x compatibility is a goal before choosing `<2`.

## Node version requirements
- `@modelcontextprotocol/sdk` 1.30.1 and 1.32.2: `engines.node >=18` (npm metadata, primary). — links in section 1.
- Node requirements for 1.31.0 and 1.32.0/1.32.1: fetched 1.31.0 (`>=18`); 1.32.0/1.32.1 not individually fetched (UNVERIFIED, expected same).

## Summary of advisory fixes and minimum safe versions

| Item | Advisory | Affected | Minimum fix | SDK bump alone? |
|---|---|---|---|---|
| SDK experimental tasks | GHSA-22jm-h49p-29qw | >=1.24.0 <1.32.0 | 1.32.0 | Yes |
| SDK body size / batch | GHSA-f897-62hf-6gxq | >=1.10.0 <1.30.1 | 1.30.1 | Yes (plus configure limits) |
| SDK validation OOM | GHSA-46jr-4wx8-v453 | 1.3.0–1.31.0 | 1.32.0 | No (set `maxToolInputElements`, `maxRequestBodySize`) |
| SDK OAuth credentials | GHSA-6qxp-vccf-f47h | 1.12.0–1.30.1 | 1.31.0 | Yes |
| hono css helper | GHSA-3gg2-335m-rxc6 (mapped to CVE-2026-126359, UNVERIFIED mapping) | 3.12.0–4.13.15 | hono 4.13.16 | No, unless lockfile resolves hono to 4.13.16+ (pnpm override otherwise) |
| fast-uri host confusion | GHSA-58mr-gqgx-xq4g (CVE-2026-84394) | 3.x before 3.1.7 | 3.1.7; 3.1.9 for CVE-2026-110180 | No, transitive via ajv (pnpm override) |
| proxy-addr IP spoofing | UNVERIFIED | <2.0.8 | 2.0.8 (per request) | UNVERIFIED |
| body-parser DoS | UNVERIFIED | >=2.0.0 <2.4.0 | 2.4.0 (per request) | UNVERIFIED |
| GHSA-mrv2-3pqr-j5jr | not found | unknown | unknown | unknown |

## Recommended next steps
1. Bump SDK to `^1.32.2` (or `>=1.32.0 <2`) and rerun the lockfile resolution.
2. Set `maxRequestBodySize` and `maxToolInputElements` per GHSA-46jr.
3. Run `pnpm why hono fast-uri proxy-addr body-parser`; add pnpm overrides only for the ones still below fixed versions.
4. Confirm GHSA-mrv2-3pqr-j5jr and GHSA-3gg2-335m-rxc6 on the GitHub advisory pages before filing.
5. Read repo CHANGELOG.md for 1.30.0 to 1.32.2 to check breaking API changes.
