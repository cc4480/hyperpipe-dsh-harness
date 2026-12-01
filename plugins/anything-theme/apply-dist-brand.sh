#!/bin/bash
# Re-brand the served DSH web shell (dist lives under node_modules and survives
# only until the next package install). Idempotent: safe to run again.
set -euo pipefail
DIST=${1:-/home/celos/super-anything/.dsh-standalone/node_modules/@deepseek-ai/dsh-web-frontend/dist}
BRAND=${BRAND_DIR:-/home/celos/super-anything/brand}
test -f "$DIST/index.html" || { echo "no dist at $DIST" >&2; exit 1; }
cp "$BRAND/anything-mark.svg" "$DIST/favicon.svg"
cp "$BRAND/anything-mark.svg" "$DIST/favicon-dark.svg"
convert "$BRAND/png/anything-mark-512.png" -resize 512x512 "$DIST/icon-512.png"
convert "$BRAND/png/anything-mark-512.png" -resize 512x512 "$DIST/icon-maskable-512.png"
convert "$BRAND/png/anything-mark-512.png" -resize 192x192 "$DIST/icon-192.png"
convert "$BRAND/png/anything-mark-512.png" -resize 180x180 "$DIST/apple-touch-icon.png"
sed -i 's|<title>DeepSeek Harness</title>|<title>anything</title>|; s|content="DSH"|content="anything"|' "$DIST/index.html"
python3 - "$DIST/manifest.webmanifest" <<'PY'
import json, sys
p = sys.argv[1]
m = json.load(open(p))
m['name'] = m['short_name'] = 'anything'
m['background_color'] = m['theme_color'] = '#0B0F14'
json.dump(m, open(p, 'w'), indent=2)
open(p, 'a').write('\n')
PY
echo "branded $DIST"