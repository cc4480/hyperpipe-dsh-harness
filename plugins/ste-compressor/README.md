# ste-compressor

Large tool results (> thresholdChars, default 4000) pass through the local
deterministic rules engine `ste-converter` (ASD-STE100-style SUMMARIZE, NO
model, no HTTP) before entering conversation history. Seam:
`tools/post-execute` waterfall, host plane, inserted in
packages/bundle/web-app/cordis.patch.yml by absolute path.

Accuracy contract (v3, 2026-12-11):
- Structured lines (ls/ss/git listings, tables, code, key:value rows, log
  rows, stack traces) pass through VERBATIM.
- IPs, versions, file names, dotted/hyphenated/camelCase identifiers,
  paths, URLs, hashes, IDs, numbers, money, emails are protected spans,
  restored character-exact.
- Facts keep line boundaries. Near-identical prose lines collapse and
  over-budget lines drop ONLY with a declared count; the original is
  spilled to disk BEFORE any replacement is accepted (fail-closed spill).
- Fenced code blocks and fence markers pass through verbatim in BOTH
  convert() and summarize(); structured/fenced lines keep their original
  indentation. Dedup is exact-byte everywhere (case variants are distinct
  facts, never silently merged).
- Multi-chunk merges keep every fact line; FAILED wins; the first
  concrete Cause wins.

Fail-open: converter error, non-text content, error results, `read` tool,
invented numbers (declared metadata counts exempt), undeclared number
loss, or a replacement that is not shorter all keep the original.
Numbers/paths the summary drops are appended mechanically
(`appendNumbers: true`, cap 40 with declared overflow); set false for
strict keep-original-on-drop.

Config: enabled, thresholdChars, skipTools, appendNumbers, maxFacts
(forced failure-line cap, default 24), maxFactChars (fact budget, default
6000), slotContextTokens/outputReserveTokens (chunk size), spillDir,
vaultSessionsDir, accountingLog, retentionDays (spilled-original retention,
default 30; <=0 disables pruning). Pruning is fail-open and runs after each
successful spill; vault session notes are the permanent record and are never
pruned. Spill files/dirs are created 0600/0700; vault notes 0600.

Test: `node test.mjs` (no service needed; throwaway temp dirs).
Restart hyperpipe-dsh-web to activate. Rollback: remove the insert block
or set enabled: false; backups live under app `backups/`:
`backups/harness-bak-20261211/packages/bundle/web-app/cordis.patch.yml.bak-compressor-20261210`
and `backups/plugins/ste-compressor/index.mjs.bak-pre-converter-20261211`
(paths relative to the app root; moved there by app hygiene 2026-12-11).
