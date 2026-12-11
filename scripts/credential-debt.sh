#!/bin/sh
# Credential-debt gate (audit P3/H3, 2026-12-11). dash-safe: temp files, no <(...).
# Scans TRACKED json for literal credentials using scripts/secret-patterns.txt.
# scripts/secret-baseline.txt lists files still carrying known debt: passes while
# hits stay inside that list, fails on any NEW file, and fails if a baselined file
# has been fixed but left listed. The list can only shrink.
ROOT=$(git rev-parse --show-toplevel 2>/dev/null) || exit 0
cd "$ROOT" || exit 1
PAT=scripts/secret-patterns.txt
SKIP=scripts/secret-skip.txt
BASE=scripts/secret-baseline.txt
[ -f "$PAT" ] || { echo 'cred-debt: missing pattern file' >&2; exit 0; }
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT INT TERM
git ls-files -- '*.json' | grep -vE -f "$SKIP" > "$TMP/files" || true
if [ ! -s "$TMP/files" ]; then echo 'cred-debt: no tracked json'; exit 0; fi
xargs -a "$TMP/files" -r git grep -ilE -f "$PAT" -- 2>/dev/null | cut -d: -f1 | sort -u > "$TMP/hits" || true
if [ ! -s "$TMP/hits" ]; then echo 'cred-debt: clean'; exit 0; fi
if [ -f "$BASE" ]; then grep -vE '^#|^$' "$BASE" | tr -d ' ' | sort -u > "$TMP/known"; else : > "$TMP/known"; fi
comm -23 "$TMP/hits" "$TMP/known" > "$TMP/new"
comm -13 "$TMP/hits" "$TMP/known" > "$TMP/gone"
STATUS=0
if [ -s "$TMP/new" ]; then
  echo 'cred-debt: NEW literal credential in tracked json (rotate, then use $ENV indirection):' >&2
  sed 's/^/  /' "$TMP/new" >&2
  STATUS=1
fi
if [ -s "$TMP/gone" ]; then
  echo 'cred-debt: stale baseline entries, file is clean now - delete its line:' >&2
  sed 's/^/  /' "$TMP/gone" >&2
  STATUS=1
fi
if [ "$STATUS" = 0 ]; then
  echo "cred-debt: ok, $(wc -l < "$TMP/hits") file(s) all covered by the baseline"
fi
exit $STATUS
