# ste-converter — deterministic English -> STE. NO model.

Carlos's order 2026-12-11: the 0.8B helper degenerates/loops on
double-compress. This replaces it with rules. Same input, same output,
every time. convert(convert(x)) === convert(x). Nothing to loop.

- converter.mjs — engine: convert(), summarize() (Result/Facts/Cause),
  runJob() (SUMMARIZE/REWRITE/COMPRESS real; QUERY/PICK/DRAFT = NONE,
  honestly — they need judgment a rules engine does not have).
- substitutions.json — own synonym->approved table (67 phrases, 292
  words). NOT the ASD dictionary (licensed). Expand freely.
- cli.mjs — echo text | node cli.mjs [--summarize|--job JOB]
- test.mjs — node test.mjs

Rules (prose only): <=20-word sentences, filler/hedge strip, safe
passive->active, number words -> numerals. Structured lines (listings,
tables, code, key:value rows, log rows, stack traces) pass through
VERBATIM. Protected spans restored character-exact: code/paths/URLs/
hashes/IDs/numbers plus IPs, versions, file names, dotted/hyphenated/
underscored/camelCase identifiers, scoped package names, money, emails.
summarize() keeps line boundaries in Facts, dedupes structured lines
only when byte-identical, and DECLARES every collapsed/dropped line
(v3 accuracy contract, 2026-12-11; the caller spills the original
before replacing).
Fences + indentation + case (2026-12-11, audit H1 residual): fenced code
and fence markers are verbatim in convert() AND summarize(); structured
and fenced lines keep original indentation (Python/YAML safe); fact dedup
is exact-byte, so case-variant lines are never silently merged.
Prose fixes (2026-12-11): a sentence-terminating period after a protected
path/URL stays out of the span (no `bundle.js..` double period), and
meaning-bearing adverbs (successfully, automatically, correctly, properly,
directly, fully, completely, entirely, exactly, precisely, individually,
separately) are preserved, not deleted. Filler/hedges (just, really,
probably, maybe) are still stripped.
Wired into plugins/ste-compressor/index.mjs directly (no HTTP, no port).
Helper service helper-08b stopped+disabled 2026-12-11; model file kept
on disk (archive only, never deleted).
