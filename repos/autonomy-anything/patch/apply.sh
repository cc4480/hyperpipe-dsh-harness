#!/bin/sh
# Apply the two autonomy enablement patches to a dsh-superagent checkout.
# Usage: sh patch/apply.sh [checkout]   (default: ~/parrot-ai/dsh-superagent)
# It edits source/config only; the running process keeps its old code until restart.
set -eu
PLUGIN=${1:-/home/celos/parrot-ai/dsh-superagent}
HERE=$(cd "$(dirname "$0")" && pwd)

[ -f "$PLUGIN/src/app/bridge.ts" ] || { echo "no bridge.ts under $PLUGIN" >&2; exit 1; }

echo "[1] bridge work route"
if grep -q "url.pathname === '/work'" "$PLUGIN/src/app/bridge.ts" 2>/dev/null; then
  echo "    already patched"
else
  patch -d "$PLUGIN" -p1 --forward < "$HERE/0001-bridge-work-route.patch"
fi

echo "[2] worker codemode entry"
if grep -q "mcp-client-codemode-worker" "$PLUGIN/cordis.patch.yml" 2>/dev/null; then
  echo "    already present"
else
  python3 - "$PLUGIN/cordis.patch.yml" "$HERE/worker-codemode.yml" <<'PY'
import sys
from pathlib import Path
cfg = Path(sys.argv[1])
snippet = Path(sys.argv[2]).read_text().splitlines()
lines = cfg.read_text().splitlines()
start = None
for i, line in enumerate(lines):
    if line.strip() == "- id: tool-fs-search" and "dsh-tool-fs-search" in "\n".join(lines[i:i+3]):
        start = i
        break
if start is None:
    sys.exit("anchor (- id: tool-fs-search) not found; insert patch/worker-codemode.yml manually")
end = next((i for i in range(start + 1, len(lines)) if lines[i].startswith("          - id:")), None)
if end is None:
    sys.exit("end of tool-fs-search block not found; insert manually")
lines[end:end] = snippet
cfg.write_text("\n".join(lines) + "\n")
print("    inserted after tool-fs-search")
PY
fi

echo "[3] rebuild"
if command -v pnpm >/dev/null 2>&1; then ( cd "$PLUGIN" && pnpm build ); else echo "    pnpm not found; build skipped"; fi

echo
echo "Now restart the profile that runs superagent so the bridge route and worker preset load."
