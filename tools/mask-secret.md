# mask-secret — YAML-aware secret masking (audit L4 procedure)

Finding L4 (AUDIT-REPORT-2026-12-11.md:93): line-based `sed` masking left the
continuation line of a multi-line YAML API key unmasked. This tool masks WHOLE
scalar values as units, so continuation lines can never leak.

## Usage (read-only; stdout only, input file never modified)
```
node app/tools/mask-secret.mjs <file>            # mask every scalar value (default, fail-closed)
node app/tools/mask-secret.mjs - < file.yaml     # stdin mode
node app/tools/mask-secret.mjs <file> --keys-only "api_key|token|password"
node app/tools/mask-secret.mjs <file> --marker "***"
```
Stderr reports the masked-value count. Exit codes: 0 ok, 1 read error, 2 bad args.

## What it masks (as one unit each)
- Block scalars `|` / `>` incl. chomping (`|-`, `>+`) and indent (`|2`) indicators,
  with interior blank lines and key-like/comment-like content lines.
- Multi-line double/single-quoted scalars (escape-aware) and multi-line plain scalars.
- Flow collections `[...]` / `{...}` (single or multi-line) — masked whole.
- Sequence items, nested mappings at any depth. Keys, indentation, full-line
  comments, `---`/`...`/`%` lines are kept. Trailing comments on masked lines are
  dropped (they can echo the secret). Anchors/tags kept; aliases (`*x`) untouched.
- Unrecognized content lines are masked whole (fail-closed).

## Procedure for credential files (e.g. ~/.dsh/.credentials.yaml)
1. Never dump the raw file into chat, logs, or tool output.
2. Run the masker on the file and inspect only its stdout.
3. Use `--keys-only` when non-secret values must stay readable; default masks all.

## Limitations
Not a general YAML parser. Keys containing `:` or `#` must be quoted. Aliases may
not resolve in masked output (anchors are kept, targets replaced). Full-line
comments are not scanned. Malformed/unsupported constructs are masked whole.

## Tests
`node --test app/tools/mask-secret.test.mjs` — 27 tests (unit + CLI). 27 pass, 0 fail
(2026-12-11).
