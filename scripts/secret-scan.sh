#!/bin/sh
# Secret scan (audit H3, 2026-12-11). One source of truth for both the pre-commit
# hook and CI: patterns in scripts/secret-patterns.txt, exclusions in scripts/secret-skip.txt.
#
#   sh scripts/secret-scan.sh                 # staged diff (pre-commit use)
#   sh scripts/secret-scan.sh --range A..B    # every added line in a commit range (CI use)
# Bypass deliberately with SKIP_SECRET_SCAN=1 (pre-commit only).
[ "$SKIP_SECRET_SCAN" = "1" ] && exit 0
ROOT=$(git rev-parse --show-toplevel 2>/dev/null) || exit 0
cd "$ROOT" || exit 1
PAT=scripts/secret-patterns.txt
SKIP=scripts/secret-skip.txt
[ -f "$PAT" ] || { echo "secret-scan: missing $PAT" >&2; exit 0; }
MODE=${1:---staged}
case "$MODE" in
  --staged) DIFF=$(git diff --cached -U0 --diff-filter=ACM 2>/dev/null) ;;
  --range)  RANGE=${2:-HEAD~1..HEAD}
            git rev-parse -q --verify "${RANGE%..*}" >/dev/null 2>&1 || { echo "secret-scan: bad range $RANGE" >&2; exit 0; }
            DIFF=$(git diff -U0 "$RANGE" 2>/dev/null) ;;
  *) echo "usage: secret-scan.sh [--staged|--range A..B]" >&2; exit 2 ;;
esac
[ -z "$DIFF" ] && exit 0
ADDED=$(printf '%s' "$DIFF" | grep -E '^\+' | grep -v '^+++')
[ -z "$ADDED" ] && exit 0
HITS=$(printf '%s' "$ADDED" | grep -vE -f "$SKIP" | grep -iE -f "$PAT")
if [ -n "$HITS" ]; then
  echo "secret-scan: possible SECRET in $MODE diff (patterns: $PAT)" >&2
  printf '%s' "$HITS" | head -10 | cut -c1-150 >&2
  echo "" >&2
  echo "Rotate anything real, strip it from the diff, or (pre-commit only) bypass with SKIP_SECRET_SCAN=1." >&2
  exit 1
fi
# upstreams.json must use $ENV indirection, never a literal credential
for f in $(git diff --cached --name-only --diff-filter=ACM 2>/dev/null); do
  case "$f" in
    */upstreams.json|upstreams.json)
      if git show ":$f" 2>/dev/null | grep -qE '"[A-Z_]*(API_KEY|TOKEN|SECRET|PASSWORD)"[[:space:]]*:[[:space:]]*"[^$"][^"]{12,}"'; then
        echo "secret-scan: $f holds a literal credential. Use \"\$ENV_VAR\" indirection." >&2
        exit 1
      fi ;;
  esac
done
exit 0
