# Smaller vulnerable dependencies: safe upgrade paths (as of 2026-12-04)

Repo facts (from /home/celos/openui-standalone/pnpm-lock.yaml and package.json): root `engines.node` is `^20.19.0 || >=22.12.0`. Locked versions: cross-spawn 7.0.6, zod 4.4.3 (and 3.25.76), lodash 4.17.21, markdown-it 14.3.0, prosemirror-view 1.42.2, dompurify 3.4.12, ws 8.21.1 and 7.5.13, devalue 5.8.2, js-yaml 3.15.2 and 4.3.0, nanoid 3.3.16 and 6.0.1, source-map-js 1.2.1, vite 6.4.3 and 7.3.6.

Verification legend: [V] verified from a primary or near-primary page fetched in this session. [S] single secondary source (aggregator or search snippet). [U] unverified.

## cross-spawn

### Takeaway
The Windows batch-file command injection (GHSA-ghv9-86vm-4v8m, CVE-2026-137199, critical) is fixed in 7.1.0 and 6.0.7. The 7.x line is the right target: 7.1.2 is the current 7.x tag and keeps `engines.node >= 8`, so it is compatible with the repo's Node range. Do not move to 8.0.0, which requires Node >=22.13.0 and so is outside the repo's engines range.

### Cited Findings
- Advisory GHSA-ghv9-86vm-4v8m: affected `>= 7.0.0 < 7.1.0` and `< 6.0.7`; patched 7.1.0 and 6.0.7; CVSS v4 9.2 critical; CWE-78; Windows only; `options.shell` not affected; published Nov 28 2026 (NVD Nov 30, GitHub DB Dec 1) — [GHSA-ghv9-86vm-4v8m via GitHub advisories](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) [V]
- The same advisory says some cases cannot be fixed by escaping alone (for example batch files that use `%~1` unquoted); the workaround is to validate input against an allowlist or call executables directly. — [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) [V]
- npm registry `cross-spawn/7.1.2`: `engines: {"node": ">= 8"}`, no deprecation flag; dependencies `which ^2.0.1`, `path-key ^3.1.0`, `shebang-command ^2.0.0` — [npm registry 7.1.2](https://registry.npmjs.org/cross-spawn/7.1.2) [V]
- npm registry dist-tags: `latest` = 8.0.0; `7x` tag = 7.1.2; `6.x` latest = 6.0.10 — [npm registry](https://registry.npmjs.org/cross-spawn) [V]
- `cross-spawn/8.0.0`: `engines: {"node": ">=22.13.0"}`; no breaking-change notice in the registry metadata — [npm registry 8.0.0](https://registry.npmjs.org/cross-spawn/8.0.0) [V]
- 7.0.0–7.0.5 engines are `>= 8` — [npm registry](https://registry.npmjs.org/cross-spawn) [V]
- Older CVE-2024-21538 (ReDoS) fixed in 7.0.5 and 6.0.6 — [Search summary, GitLab/Snyk](https://advisories.gitlab.com/npm/cross-spawn/CVE-2024-21538/) [S]
- The "argument injection via backslashes (>=7.0.4 <7.1.0, high)" advisory cited in the request was not located as a separate ID in this session. The GHSA-ghv9 fix (7.1.0) covers the same version window, so 7.1.x is expected to address it too. [U] for the separate advisory's ID and details.

### Inferences
- `^7.0.6` in `@openuidev/openui-cli` already admits 7.1.2, so a lockfile refresh (`pnpm update cross-spawn` or a re-resolve) should reach 7.1.x with no override and no parent upgrade. This is a semver-compatible bump.
- The parent package upgrade is not needed. An override is only needed if the lockfile keeps 7.0.6 because some other transitive parent pins it; check with `pnpm why cross-spawn`.
- Moving to 8.x would break the repo's Node engines (Node 20.19 and 22.12 both fail `>=22.13.0`).

### Gaps
- 7.1.x `engines` field taken from 7.1.2 only; 7.1.0 and 7.1.1 not individually checked. [U]
- Breaking-change list for 7.1.x: the advisory describes new behavior (quoting, `/e:on /v:off`, `TypeError` on line breaks in batch-file arguments). Callers that passed line breaks or relied on unquoted batch-file behavior would see changed behavior. No CHANGELOG entry was fetched. [U]

## zod

### Takeaway
The memory-exhaustion fix is in 4.6.6, and the 4.6.6 release notes independently describe a size-bound check on array/set/map before element parsing. The move from the locked 4.4.3 to 4.6.x is a semver-compatible minor/patch bump within `^4.2.0` and `^4.3.6`, but 4.6.0 and 4.6.3 changed behavior, so review those before bumping. `@ag-ui/core` is not on zod 4 at all.

### Cited Findings
- zod v4.6.6 release notes: "checks array, set, and map size bounds before parsing elements" (the fix). The same page notes six malicious commits were pushed to `main` and reverted, and that none were published to npm. — [zod releases](https://github.com/colinhacks/zod/releases) [V for release text; the malicious-commit note is from the same page]
- zod 4.6.0: `.validate()`, `z.instanceof().properties()`, standalone `z.properties()`, `z.iban()`, `z.withParser()`, faster CJS; "error maps now run when `result.error` is first read, not at parse time"; `z.emoji()` now rejects strings made only of emoji components — [zod releases](https://github.com/colinhacks/zod/releases) [V]
- zod 4.6.3: removes standalone `z.properties()` introduced in 4.6.0 (`z.instanceof().properties()` unchanged) — [zod releases](https://github.com/colinhacks/zod/releases) [V]
- zod 4.6.4 adds `z.currencyCode()` and speeds `z.url()` via `URL.canParse()`; 4.6.5 reverts `z.currencyCode()` — [zod releases](https://github.com/colinhacks/zod/releases) [V]
- Advisory: uncontrolled resource consumption on array validation, affected up to and including 4.6.5, fix 4.6.6; identifier CVE-2023-54404 / GHSA-mrhx-c7xc-m3w5 (GitLab shows withdrawn; others active) — [VulnCheck](https://www.vulncheck.com/advisories/zod-uncontrolled-resource-consumption-via-array-validation) [S]; 4.6.6 as fix corroborated by Snyk — [Snyk search summary](https://security.snyk.io/) [S]. The GitHub advisory query for zod returned no results, so the GHSA page was not verified. [U]
- `@ag-ui/core@0.0.57` declares `"zod": "^3.22.4"` (lock resolves to 3.25.76); its dist imports `from "zod"` — [package.json in node_modules](https://www.npmjs.com/package/@ag-ui/core) [V, from local install]
- `@openuidev/langchain` declares `zod ^4.2.0` (packages/langchain/package.json); `docs` declares `zod ^4.3.6`. Repo imports: 386+ files use `zod/v4`, 81 use `zod` — local grep [V]

### Inferences
- Upgrading zod to 4.6.6 is in-range for both direct dependents (`^4.2.0`, `^4.3.6`), so a lockfile refresh suffices; no parent upgrade or override is needed.
- The `@ag-ui/core` zod dependency is zod 3, so the zod 4 upgrade does not change it, and the advisory (4.x) does not apply to it. The premise that `@ag-ui/core` is affected by the 4.x advisory is not supported by its package.json. Its own zod-3 range is a separate question.
- The API used by langchain (`z.object`, `z.infer`, etc.) is unaffected by the 4.6 changes listed above, but `z.emoji`, error-map usage, `z.properties`, and `z.currencyCode` should be grepped in `packages/langchain` before bumping. Not done in this session. [U]

### Gaps
- 4.4.x to 4.5.x changelog entries (4.4.0–4.5.2) were not visible on the release page. [U]
- GitHub advisory text for the zod memory issue not verified (query returned nothing). [U]

## lodash (under @openuidev/thesys)

### Takeaway
Advisory GHSA-r5fr-rjxr-66jc (CVE-2026-4800, High, CVSS 3.1 8.1) affects `<=4.17.23`, and the fix version is contested: OSV lists 4.18.0 as fixed, while the CVE/Snyk pages say 4.18.1. Target 4.18.1. Locked version is 4.17.21 (vulnerable). Upgrade is a minor bump (4.17→4.18), which is semver-compatible if the range allows it; otherwise a `pnpm.overrides` entry is needed.

### Cited Findings
- OSV GHSA-r5fr-rjxr-66jc: lodash, lodash-es, lodash-amd, lodash.template introduced 4.0.0, fixed 4.18.0; last known affected `<= 4.17.23`; severity HIGH; GitLab CVSS 8.1, CWE-94 — [OSV](https://osv.dev/vulnerability/GHSA-r5fr-rjxr-66jc) [V]
- OSV CVE page and Snyk `lodash.template` pages describe vulnerable versions as `<4.18.1` — [OSV CVE-2026-4800](https://osv.dev/vulnerability/CVE-2026-4800), [Snyk](https://security.snyk.io/vuln/SNYK-JS-LODASH-15869625) [S]
- Root cause per Rapid7: the CVE-2021-23337 fix validated the `variable` option but not `options.imports` key names — [Rapid7](https://www.rapid7.com/db/vulnerabilities/cve-2026-4800/) [S]
- Workaround per OSV: do not pass untrusted input as key names in `options.imports` — [OSV](https://osv.dev/vulnerability/CVE-2026-4800) [S]

### Inferences
- The advisory is only exploitable where `_.template` is called with untrusted `options.imports` key names. Exploitability in the repo depends on whether any code path passes user-controlled options to `_.template`. Not checked. [U]
- Parent-upgrade vs override: `@openuidev/thesys@0.3.2` is the parent; whether its declared lodash range admits 4.18.x was not verified. [U]

### Gaps
- Breaking changes between 4.17.x and 4.18.x not verified (no release notes fetched). [U]

## dompurify (under docs>mermaid)

### Takeaway
Locked at 3.4.12. The `<3.5.0` threshold from the request was not confirmed; no DOMPurify advisory was found on GitHub for this query. Treat as unverified.

### Cited Findings
- GHSA-m4gq-x24j-jpmf (High, published Oct 22 2024) is a prototype-pollution advisory for mermaid's bundled DOMPurify. Affected and patched ranges not shown in the fetched page. — [GitHub advisories search](https://github.com/advisories?query=dompurify+mermaid) [S]

### Gaps
- Patched version and affected range for the `<3.5.0` claim: not verified. [U]
- Whether mermaid rendering of user-supplied diagrams reaches the affected code path: not checked. [U]
- Whether the bundled DOMPurify inside mermaid can be overridden without a mermaid upgrade: not verified. [U]

## markdown-it (under @tiptap/extension-placeholder)

### Takeaway
Locked at 14.3.0. The `<14.3.2` threshold from the request is probably incomplete: a search-snippet advisory (GHSA-gfr2-rv44-r23c / CVE-2026-111758) lists affected `14.1.0 ≤ v < 14.3.3`, with fixes 14.3.3 and 15.0.3. Target at least 14.3.3 (or 15.0.3 on the 15.x line), and verify against the GitHub advisory directly.

### Cited Findings
- GHSA-253c-mchw-3w2r (Medium 5.3, CWE-400/407): `linkify: true` quadratic paths; affected `<14.3.1` and `15.0.0 ≤ v < 15.0.1`; fixed 14.3.1 and 15.0.1 — [GitLab advisory](https://advisories.gitlab.com/npm/markdown-it/GHSA-253c-mchw-3w2r/) [S]
- GHSA-gfr2-rv44-r23c / CVE-2026-111758 (GitLab 7.5): super-linear slowdown on large inputs; affected `14.1.0 ≤ v < 14.3.3`, `15.0.0 ≤ v < 15.0.3` — [GitLab advisory](https://advisories.gitlab.com/npm/markdown-it/CVE-2026-111758/) [S]
- GHSA-38c4-r59v-3vqw / CVE-2026-2327: regex issue in linkify; introduced 13.0.0, fixed 14.1.1 — [OSV](https://osv.dev/vulnerability/GHSA-38c4-r59v-3vqw) [S]
- Request's `<14.3.2` threshold: no advisory naming 14.3.2 as the fix was found. [U]

### Inferences
- 14.3.0 (locked) is affected by GHSA-253c and GHSA-gfr2. Both are tied to `linkify`; a placeholder extension is unlikely to enable linkify, so exploitability in tiptap placeholder use is low, but the dependency path needs `pnpm why markdown-it` to confirm. [U]
- Parent-upgrade vs override: unknown which package actually declares markdown-it at 14.3.0 in this tree. [U]

### Gaps
- Whether `@tiptap/extension-placeholder` depends on markdown-it at all (it may come from a different tiptap package). [U]

## prosemirror-view (under @tiptap)

### Takeaway
Locked at 1.42.2. The fix is 1.42.3 (GHSA-c8x8-7fp4-3x9w / CVE-2026-104847, CVSS v4 8.5), a patch bump. This is exploitable through paste handling of attacker-provided HTML in an editor, so it is relevant wherever the tiptap editor accepts pasted HTML from untrusted sources.

### Cited Findings
- All versions before 1.42.3 affected; 1.42.3 adds validation for paste-handling XSS; no workaround listed — [Mend/Patchstack/vulert search summaries](https://patchstack.com/database/npm/plugin/prosemirror-view/vulnerability/npm-prosemirror-has-a-xss-vulnerability-in-prosemirror-view-s-paste-handling) [S]
- ProseMirror maintainer says exploitation is obscure ("very clever very obscure trick") — [ProseMirror discuss](https://discuss.prosemirror.net/t/xss-vulnerability-found-in-prosemirror-view/9067) [S]
- Atlassian community report: packages pinning 1.41.5 block the parent upgrade, and a root npm override to 1.42.3 installs but raises ELSPROBLEMS — [Atlassian community](https://community.developer.atlassian.com/t/forge-react-bridge-dependencies-pin-vulnerable-prosemirror-view-1-41-5-ghsa-c8x8-7fp4-3x9w/103359) [S, single user report]

### Inferences
- Upgrade path: in-range bump (`^1.42`) if parent allows it; otherwise a `pnpm.overrides` entry to 1.42.3. Semver-compatible patch.
- Shipped-to-consumers question: prosemirror-view is a runtime dependency of the tiptap editor. Whether a published openui package ships it depends on which package declares it. [U]

## ws (under docs>openai)

### Takeaway
Locked at 8.21.1 (and 7.5.13). The request's `>=8.0.0 <8.23.0` range is not supported by any advisory I found. The two ws advisories I did find are already satisfied by 8.21.1: GHSA-96hv-2xvq-fx4p (CVE-2026-48779, memory-exhaustion DoS, 8.x fixed 8.21.0) and GHSA-58qx-3vcg-4xpx (CVE-2026-45736, fixed 8.20.1). If an advisory with fix 8.23.0 exists, 8.21.1 would be vulnerable, but I could not locate it.

### Cited Findings
- GHSA-96hv-2xvq-fx4p: affected ranges 1.1.0–5.2.5; 6.0.0–6.2.4; 7.0.0–7.5.11; 8.0.0–8.21.0 (fixed in 5.2.5, 6.2.4, 7.5.11, 8.21.0). Severity 7.5 (High). — [OSV GHSA-96hv-2xvq-fx4p](https://osv.dev/vulnerability/GHSA-96hv-2xvq-fx4p) [V]
- GHSA-58qx-3vcg-4xpx / CVE-2026-45736: uninitialized memory disclosure in `websocket.close()`, fixed 8.20.1 — [search summary](https://osv.dev/GHSA-58qx-3vcg-4xpx) [S]
- No advisory covering ws 8.23.0 was located. [U]

### Gaps
- Advisory with fix 8.23.0 (the request's upper bound): not found. Check osv.dev with `ecosystem:npm ws` before relying on the request's range. [U]

## devalue, js-yaml, nanoid, source-map-js, vite (under docs and fumadocs-mdx)

Not researched in this session. Locked: devalue 5.8.2; js-yaml 3.15.2 and 4.3.0; nanoid 3.3.16 and 6.0.1; source-map-js 1.2.1; vite 6.4.3 and 7.3.6. No fix version, advisory ID, or parent-upgrade path was verified. [U] for all. Note js-yaml 3.15.2 still resolves in the lockfile, so confirm which parent pulls it.

## Cross-cutting questions

### Parent upgrade vs semver-compatible override
- cross-spawn: direct dependency, in range, no override needed. Lockfile refresh only.
- zod: direct dependency in docs and langchain, both ranges admit 4.6.6. Lockfile refresh only.
- lodash, dompurify, markdown-it, prosemirror-view: transitive. Whether a range-bump suffices depends on the parent's declared range, which was not checked for each. [U] for the exact parent constraints. Expect `pnpm.overrides` for any parent that pins an exact or older range.
- ws: already fixed for the advisories found (8.21.1 locked).

### Dev tooling vs shipped to library consumers
- docs app (devalue, js-yaml, dompurify via mermaid, markdown-it via tiptap, prosemirror via tiptap, nanoid, source-map-js, vite, ws via openai): the docs app is not a published library, so these apply to the docs build and its served site, not to npm consumers. Whether the docs app bundles any of these into a publicly served page is not verified. [U]
- cross-spawn: a dependency of `@openuidev/openui-cli`, which is a published CLI. Risk applies to users on Windows who spawn batch files with untrusted arguments. [V for the advisory scope; the CLI's own usage was not checked]
- zod: a dependency of `@openuidev/langchain`, a published library. Memory exhaustion applies to any consumer validating attacker-sized arrays with it. [S]
- lodash via `@openuidev/thesys`: whether thesys is a runtime dependency of a published package was not checked. [U]

### Exploitability in untrusted-input contexts
- mermaid rendering user-supplied diagrams: relevant to the DOMPurify issue, but the affected version range and code path are unverified. [U]
- tiptap placeholder and paste handling: prosemirror-view's paste XSS (GHSA-c8x8-7fp4-3x9w) is relevant wherever the editor accepts pasted HTML. The placeholder extension itself is not the vector. markdown-it linkify issues are unlikely to be triggered through placeholder. [S/U]
- lodash `_.template`: exploitable only if untrusted input reaches `options.imports` key names. [S]

## Summary table

| Package | Locked | Fix (verified/claimed) | Target | Semver-compatible? | Parent upgrade needed? |
|---|---|---|---|---|---|
| cross-spawn | 7.0.6 | 7.1.0 (GHSA-ghv9) [V] | 7.1.2 | Yes (`^7.0.6`) | No |
| zod | 4.4.3 | 4.6.6 [S/V release note] | 4.6.6 | Yes (`^4.2`, `^4.3.6`) | No; review 4.6.0 and 4.6.3 changes |
| @ag-ui/core | zod ^3.22.4 | Not affected by zod 4 advisory [V] | n/a | n/a | n/a |
| lodash | 4.17.21 | 4.18.0 or 4.18.1 (conflicting) [S] | 4.18.1 | Minor bump; depends on parent range | Likely override |
| dompurify | 3.4.12 | `<3.5.0` threshold unverified [U] | unknown | unknown | unknown |
| markdown-it | 14.3.0 | 14.3.1 and 14.3.3 (multiple advisories) [S] | 14.3.3 | Minor bump | Unknown |
| prosemirror-view | 1.42.2 | 1.42.3 (GHSA-c8x8) [S] | 1.42.3 | Patch bump | Override if pinned |
| ws | 8.21.1 | 8.21.0 and 8.20.1 satisfied; 8.23.0 advisory not found [U] | 8.21.1 (or newer) | n/a | n/a |
| devalue, js-yaml, nanoid, source-map-js, vite | various | not researched [U] | n/a | n/a | n/a |

## Verification gaps
- zod 4.6.6 fix confirmed only by release-note text and a Snyk summary; GHSA page not located.
- lodash fixed version conflict (4.18.0 vs 4.18.1) not resolved.
- dompurify `<3.5.0` and markdown-it `<14.3.2` thresholds in the request not confirmed; markdown-it has later fixes that the request does not list.
- ws 8.23.0 advisory not found.
- Package-level exploitability in mermaid, tiptap, and thesys not checked in code.
- Breaking changes for lodash 4.18.x, cross-spawn 7.1.x, and zod 4.5.x are not fully verified.
