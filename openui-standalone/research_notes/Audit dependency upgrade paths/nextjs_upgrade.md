# Next.js 16.2.6 upgrade path (docs app), as of 2026-12-04

## Local state (verified)

- `docs/package.json` pins `"next": "16.2.6"` (exact). `eslint-config-next` also 16.2.6.
- `pnpm-lock.yaml`: `next@16.2.6` declares optional dep `sharp: ^0.34.5`; the lock resolves `sharp: 0.34.5` (line ~21612) and `@img/sharp-*@0.34.5` entries. No `sharp` directory was found under `docs/node_modules` (pnpm layout; not fully checked).
- `docs/next.config.mjs`: `serverExternalPackages: ["@takumi-rs/image-response"]`, top-level `turbopack.root`, `images.qualities: [75, 95]`, rewrites/redirects present. No `experimental` key, no `cacheComponents`, no `serverActions` config, no `viewTransition`/`appNewScrollHandler`/`lockDistDir` flags (grep verified).
- `docs/proxy.ts` exists (already renamed from middleware).
- OG images use `@takumi-rs/image-response` (`docs/lib/og/render.tsx`), not `next/og`. Grep found no `next/og` import in `docs/`.

## Registry and release state (verified)

- npm `next` dist-tags: `latest` = **16.5.0**, `backport` = 15.5.29, `canary` = 16.6.0-canary.3, `rc` = 16.5.0-rc.6. (npm registry, queried 2026-12-04.)
- Next 16.x stable releases and publish dates (npm `time`): 16.4.0 (2026-10-06), 16.4.1 (10-14), 16.4.2 (10-15), 16.4.3 (10-23), 16.4.4 (11-02), 16.4.5 (11-03), 16.4.6 (11-09), **16.5.0 (2026-12-02)**.
- 16.5.0 `optionalDependencies.sharp` = `^0.35.6`. 16.4.5 requires `sharp ^0.35.5`. 16.2.6 requires `^0.34.5`.
- Official 16.5 post (https://nextjs.org/blog/next-16-5, published Dec 2, 2026) lists features only. I saw no breaking-change section in that post.
- Official security index (https://nextjs.org/blog/security) lists: November 2026 release (2026-11-03, 16.4.5 / 15.5.29); **upcoming December release on 2026-12-15, not yet published**, covering 8 High, 1 Medium, 1 Low in Next.js plus 1 Medium in Vercel's integration. It will ship on the **16.5.x** line.

## Advisories affecting 16.2.6 (GitHub advisory API, `affects=next`; first_patched_version)

Lines marked "16.2.6 affected" are in range for the pinned version.

| Advisory (GHSA / CVE) | Sev | Vulnerable range | First patched | 16.2.6 affected? |
|---|---|---|---|---|
| Unauth RCE, Image Optimization, AVIF (GHSA-2xp9-vwfh-vxw4) | critical | >=16.0.0 <16.3.3 | 16.3.3 | yes |
| Unauth RCE, Windows-hosted servers (GHSA-p293-qw3h-jr36 / CVE-2026-75604) | critical | >=16.0.0 <16.3.3 | 16.3.3 | yes (only matters if Windows-hosted) |
| RCE in `next/og` ImageResponse (GHSA-vcvr-r3jv-pc5j) | critical | >=16.2.0 <16.3.6 | 16.3.6 | yes (range), but docs app does not use `next/og` |
| Unauth RCE, Image Optimization, SVG (GHSA-2464-fhr4-w9xw) | critical | >=16.0.0 <=16.4.0 | 16.4.1 | yes |
| Unauth RCE, `use cache` returning typed arrays (GHSA-673q-mjm6-r5xr) | critical | >=16.0.0 <=16.4.0 | 16.4.1 | yes (only if `use cache` is used) |
| Server Actions DoS (GHSA-p3m5-59mp-jv5r / CVE-2026-94482) | high | >=16.0.0 <=16.4.0 | 16.4.1 | yes |
| Middleware/Proxy bypass, Turbopack + single locale (GHSA-6gpp-xcg3-4w24 / CVE-2026-64642) | high | >=16.0.0 <16.2.11 | 16.2.11 | yes |
| SSRF in Server Actions on custom servers (GHSA-89xv-2m56-2m9x / CVE-2026-64649) | high | >=16.0.0 <16.2.11 | 16.2.11 | yes |
| SSRF in rewrites (GHSA-p9j2-gv94-2wf4 / CVE-2026-64645) | high | >=16.0.0 <16.2.11 | 16.2.11 | yes |
| SSRF in Image Optimization (GHSA-cjq9-62q9-8jv4 / CVE-2026-94483) | high | >=16.0.0 <16.3.8 | 16.3.8 | yes |
| Server Actions DoS (GHSA-m99w-x7hq-7vfj / CVE-2026-64641) | high | >=16.0.0 <16.2.11 | 16.2.11 | yes |
| Cache leak across root params, nested `use cache` (GHSA-vc7v-qv4w-wrv8 / CVE-2026-119351) | medium (API) | >=16.2.0 <=16.4.4 | 16.4.5 | yes |
| Info disclosure, `unstable_cache` root params (GHSA-mfr8-8qww-v76h / CVE-2026-119790) | medium (API); "High" per Nov blog | >=16.3.0 <=16.4.4 | 16.4.5 | no (range starts 16.3.0) |
| SVG rejection bypass in Image Optimization (GHSA-7qx7-33qx-rqx2 / CVE-2026-119347) | medium | >=16.0.0 <=16.4.4 | 16.4.5 | yes |
| Cross-client response injection (GHSA-pc58-hwjq-p385 / CVE-2026-119348) | medium | >=16.0.0 <=16.4.4 | 16.4.5 | yes (needs specific reverse proxy) |
| Cross-user cache, binary `use cache` args (GHSA-rhh4-g77r-r9qj / CVE-2026-119349) | medium | >=16.0.0 <=16.4.4 | 16.4.5 | yes (if `use cache` used) |
| Shared fallback shell cache poisoning (GHSA-vvgp-ww4w-46vf / CVE-2026-119350) | medium | >=16.4.0 <=16.4.4 | 16.4.5 | no |
| HttpOnly cookie exposure, Edge routes (GHSA-f3mh-rxg3-f5g2 / CVE-2026-119346) | medium | >=16.0.0 <=16.4.4 | 16.4.5 | yes (only if Edge route handlers set cookies) |

Your requested list maps to: AVIF RCE -> 16.3.3; next/og RCE -> 16.3.6; use cache RCE -> 16.4.1; Windows RCE -> 16.3.3; Turbopack proxy bypass -> 16.2.11; Server Actions DoS (<=16.4.0) -> 16.4.1; SSRF custom servers -> 16.2.11; SSRF rewrites -> 16.2.11; SSRF Image Optimization -> 16.3.8. All of these are stable releases in the advisory data. I found no advisory whose only fix is a canary or RC.

Note on your ranges: the AVIF RCE range is `<16.3.3`, so **16.2.11 does not fix it**. A 16.2.x patch alone is not enough for the RCEs. The "<=16.4.0 and <16.3.3" split in your request is two separate advisories. The SVG RCE fix is 16.4.1, not 16.3.3.

## Minimum fixed version

- Minimum that clears every critical/high advisory in the table above: **16.4.1** (fixes use-cache RCE, SVG RCE, Server Actions DoS and all the 16.3.x items, since 16.4.1 is above 16.3.8 and 16.3.6 on their lines).
- Minimum that also clears the November medium/High cache and SVG-bypass items: **16.4.5**.
- Latest stable: **16.5.0**. Whether 16.5.0 includes every 16.4.5 fix is inferred from the version order, not verified against the 16.5.0 changelog.
- Note that 16.5.0 does **not** clear the 15 December advisories. Those are not public yet, and they will ship as 16.5.x. Recommend re-checking after 2026-12-15.

## Breaking changes 16.2.6 -> 16.4.5 / 16.5.0

Verified from the upgrade guide (https://nextjs.org/docs/app/guides/upgrading/version-16, lastUpdated 2026-12-04) and the 16.5 post. The guide is a 15->16 migration, so many items are already in effect on 16.2.6. Those are marked.

- Already in effect on 16.2.6 (Next 16.0 changes, per guide): `proxy.ts` instead of middleware (done here), top-level `turbopack` config (done here), Turbopack as default bundler, async `params`/`searchParams`/`cookies()`/`headers()`, `cacheLife`/`cacheTag` stable, React 19.2 canary, Node.js 20.9+ minimum, `images.minimumCacheTTL` default 4h, `images.imageSizes` default without 16, `images.qualities` default `[75]` (docs app already sets `[75, 95]`), `images.maximumRedirects` default 3, `images.dangerouslyAllowLocalIP` default blocking, local image query strings need `images.localPatterns.search`, `next lint` removed, `serverRuntimeConfig`/`publicRuntimeConfig` removed, `experimental.dynamicIO`/`useCache` removed, `AMP` removed.
- Removed in later 16.x minors (flags not present in docs config, so no action): `experimental.viewTransition` (removed 16.3.0), `experimental.appNewScrollHandler` (removed 16.4.0), `experimental.lockDistDir` (removed 16.5.0).
- 16.5.0 defaults: Turbopack GC enabled by default (`turbopackGc`). Faster Turbopack builds (vendor benchmark only). `next build --analyze`. `'use cache: remote'` may reuse entries across deployments. Experimental: `experimental.requestInsights`, `experimental.goRoutes`, `experimental.imgOptSafeMode` (all opt-in). No breaking change listed in the 16.5 post.
- Image config in 16.x: `images.localPatterns.search` required for local `src` with query strings. Docs app uses only `qualities`; whether any local image has a query string is unverified.
- Revalidate API (Next 16.0): `revalidateTag` takes a second arg (`'max'`). Only relevant if the app calls it. Not verified in docs.

Gaps:
- 16.3 and 16.4 release posts and changelogs were not fetched, so there may be breaking changes between 16.2.6 and 16.4 that I did not verify.
- Server Actions `allowedOrigins`: no information found in this research. Docs app has no `serverActions` config.
- `cacheComponents`: not enabled in docs. Enabling it is a separate migration and is not required for the security patches (per guide, "not enabled merely to complete the upgrade").
- Whether the `dangerouslyAllowLocalIP`, `maximumRedirects` and `minimumCacheTTL` defaults changed in any 16.3 to 16.5 release: unverified (guide does not give a version).

## Mitigations if upgrade is deferred (applicability to each advisory)

Untested assumptions; none of these were run here.

- Image Optimization (AVIF/SVG RCE, SSRF, SVG bypass): `images.unoptimized: true` removes the optimizer endpoint entirely, which covers all image advisories. Restricting `images.remotePatterns` only limits SSRF. Removing AVIF from `images.formats` should block the AVIF RCE only; not verified. Disabling SVG (`dangerouslyAllowSVG` default false) does not block the Nov SVG bypass (GHSA-7qx7), which the advisory describes as an allowlist-independent issue for SVG-capable backends.
- `next/og` RCE: docs app does not import `next/og` (it uses `@takumi-rs/image-response`). Likely not reachable, but transitive use unverified.
- Windows RCE: only if production runs on Windows.
- `use cache` RCE and cache leaks: only if `"use cache"` directives or `cacheComponents` are used. Grep was not run in `docs/` for `use cache`; this is a TODO.
- Turbopack proxy bypass: needs App Router + Turbopack + single locale per advisory title. Docs app has `proxy.ts` and Turbopack root set; whether it has a single locale is unverified.
- Server Actions DoS / SSRF custom servers: applicable only if Server Actions are used and the deployment is a custom server; unverified.
- SSRF in rewrites: applicable only if rewrites use attacker-controllable destinations; docs rewrites were not reviewed.

## sharp

- Resolved sharp in `pnpm-lock.yaml`: **0.34.5** (via next 16.2.6 optional dep `^0.34.5`).
- Advisories against sharp (GitHub advisory API):
  - GHSA-f88m-g3jw-g9cj (high, 2026-07-21): libvips CVE-2026-33327, -33328, -35590, -35591. Vulnerable `<0.35.0`, patched **0.35.0**.
  - GHSA-rgj7-g3m4-5g8c (high, 2026-09-08): libheif GHSA-g89c-p67h-r497 and GHSA-2jg2-4ch7-h545. Vulnerable `<0.35.4`, patched **0.35.4**.
  - GHSA-wq5f-xc86-pv6w (high, 2026-10-06): librsvg CVE-2026-96889. Vulnerable `<0.35.5`, patched **0.35.5**.
- Minimum safe sharp: **0.35.5** (0.35.6 is latest, published 2026-11-28).
- 16.4.5 requires `sharp ^0.35.5`; 16.5.0 requires `^0.35.6`. Upgrading Next resolves sharp correctly. Staying on 16.2.6 requires a pnpm override for sharp to 0.35.5+ (not tested here).
- Docs build with sharp 0.35.x: **unverified**. Not run. Sharp 0.35.6 depends only on semver, @img/colour and detect-libc (npm metadata), so no obvious native-build issue, but an actual build is required to confirm.

## Sources

- Next.js security index: https://nextjs.org/blog/security (fetched)
- November 2026 security release: https://nextjs.org/blog/november-2026-security-release (fetched)
- Upcoming December 2026 security release: https://nextjs.org/blog/upcoming-nextjs-security-release-december-2026 (fetched)
- Next.js 16.5 post: https://nextjs.org/blog/next-16-5 (fetched)
- Upgrade guide to 16: https://nextjs.org/docs/app/guides/upgrading/version-16 (fetched)
- GitHub advisories for `next` and `sharp` (api.github.com/advisories?ecosystem=npm&affects=...) (queried)
- npm registry `next` and `sharp` dist-tags, versions and time metadata (queried 2026-12-04)
- Search-result summaries (secondary, not relied on for version numbers): DEV Community, turbostarter, webepex, vulncheck, corgea.

## Conflicts and unverified points

- GHSA-mfr8-8qww-v76h severity: GitHub API says medium; the Nov blog says High. Not relevant to 16.2.6 (range starts 16.3.0).
- Earlier search summaries said 16.4.1 was "Active LTS" and 16.4.5 was "Active LTS"; the Nov blog says 16.4.5 is Active LTS. Consistent.
- Secondary sources disagreed on the 16.x timeline. Primary sources and the advisory API data were used instead.
- No release notes for 16.4.x patch releases were fetched. Whether 16.4.6 contains extra security fixes: unverified.
- Docs app build, test and runtime were not run. All "applicability" statements are inferences from code grep and advisory text.
