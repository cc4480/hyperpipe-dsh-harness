#!/usr/bin/env bash
# node-kit installer — run ON a fresh Linux box (any distro: Parrot, Kali,
# Ubuntu, Debian, Arch...). Sets up a Code Mode gateway node that connects
# this box's full installed toolset to the DeepSeek harness:
#   <node-dir>/gateway/  the gateway code
#   <node-dir>/catalog/  inventory.sh + build-catalog.py + catalog-compact.json
#   <node-dir>/run/      tokens, engagements, watchdog, logs
# It does NOT edit your crontab and never prints the gateway token.
# Usage: ./install.sh [node-dir]     (default: $HOME/node-ai, or $NODE_HOME)
set -eu
KIT="$(cd "$(dirname "$0")" && pwd)"
BASE="${1:-${NODE_HOME:-$HOME/node-ai}}"

fail() { echo "INSTALL ABORT: $*" >&2; exit 1; }

# --- prerequisites ---
command -v python3 >/dev/null 2>&1 || fail "python3 not found in PATH"
command -v node >/dev/null 2>&1 || fail "node not found in PATH (need >= 20)"
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
[ "$NODE_MAJOR" -ge 20 ] || fail "node >= 20 required, found $(node --version)"
command -v curl >/dev/null 2>&1 || fail "curl not found in PATH (watchdog needs it)"
echo "prereqs ok: node $(node --version), python3 $(python3 --version 2>&1 | awk '{print $2}')"

# --- layout + copy the kit in ---
mkdir -p "$BASE/gateway" "$BASE/catalog" "$BASE/run"
cp "$KIT"/gateway/*.mjs "$BASE/gateway/"
cp "$KIT/inventory.sh" "$KIT/build-catalog.py" "$BASE/catalog/"
cp "$KIT/watchdog.sh" "$BASE/run/watchdog.sh"
chmod +x "$BASE/catalog/inventory.sh" "$BASE/run/watchdog.sh"
echo "kit copied -> $BASE"

# --- inventory this box + build the compact code-mode catalog ---
echo "inventorying this host's tools (can take a minute)..."
bash "$BASE/catalog/inventory.sh" "$BASE/catalog"
python3 "$BASE/catalog/build-catalog.py" "$BASE/catalog/catalog.json" "$BASE/catalog/catalog-compact.json"

# --- secrets + state (never printed, never clobbered on re-run) ---
if [ ! -s "$BASE/run/gateway-token.txt" ]; then
  ( umask 077; head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n' > "$BASE/run/gateway-token.txt" )
  echo "gateway token generated -> run/gateway-token.txt (chmod 600, value not shown)"
fi
chmod 600 "$BASE/run/gateway-token.txt"
if [ ! -e "$BASE/run/engagements.json" ]; then
  printf '{"engagements": []}\n' > "$BASE/run/engagements.json"
  echo "empty engagements file created -> run/engagements.json"
fi
if [ ! -e "$BASE/run/token.txt" ]; then
  : > "$BASE/run/token.txt"
  echo "NOTE: run/token.txt is empty — put this node's upstream (AlterEgo) session token in it before starting the gateway."
fi

cat <<EOF

== node-kit installed at $BASE ==

Start the gateway:
  cd $BASE/gateway
  CODEMODE_TOKEN_FILE=$BASE/run/token.txt \\
  CODEMODE_NATIVE_CATALOG=$BASE/catalog/catalog-compact.json \\
  CODEMODE_ENGAGEMENTS=$BASE/run/engagements.json \\
  CODEMODE_GATEWAY_TOKEN_FILE=$BASE/run/gateway-token.txt \\
  nohup node gateway.mjs >> $BASE/run/gateway.log 2>&1 &

Watchdog (self-healing) — add these two lines to your crontab yourself
(install.sh does not edit crontab). Run: crontab -e
  */10 * * * * $BASE/run/watchdog.sh >/dev/null 2>&1
  @reboot sleep 30 && $BASE/run/watchdog.sh >/dev/null 2>&1

Connect the DeepSeek harness — gateway URL: http://127.0.0.1:8091/mcp
Add this entry to the harness profile's cordis.patch.yml (the token is read
from the harness process env at launch — it never appears in the file):

- id: mcp-node
  name: '@deepseek-ai/dsh-mcp-client'
  config:
    serverName: node
    transport: streamable-http
    url: http://127.0.0.1:8091/mcp
    headers:
      Authorization: !!js '\`Bearer \${process.env.NODE_MCP_TOKEN}\`'
    toolCallTimeoutMs: 120000
    startupTimeoutMs: 30000

Launch the harness with the token in its environment:
  NODE_MCP_TOKEN=\$(cat $BASE/run/gateway-token.txt) <harness launch command>

Proof ladder (see README.md): /health counts, 401 without token,
tools/list = [search, execute], search finds a tool, execute runs it on
localhost, out-of-scope target denied before anything runs.
EOF
