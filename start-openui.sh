#!/bin/bash
# Start the OpenUI Svelte app with its server-side keys loaded from their
# on-box homes. Always launch the app through this script — a bare
# "vite dev" has no THESYS_API_KEY and the app will ask for an API key.
# Node 24 is REQUIRED: the harness lane spawns its SDK child under
# process.execPath, and the child dies instantly under Node 20.
#
# The dev server holds API keys, so it binds one address only: this machine's
# Tailscale IP when Tailscale is up (reachable from your own devices), else
# loopback. Override with OPENUI_HOST=<address>. Never bind all interfaces.
NODE_DIR="$HOME/.nvm/versions/node/v24.22.3/bin"
if [ ! -x "$NODE_DIR/node" ]; then
  echo "Node v24.22.3 is required but not installed. Run: nvm install 24.22.3" >&2
  exit 1
fi
export PATH="$NODE_DIR:$PATH"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$HERE/examples/app-frameworks/svelte" || exit 1
if [ ! -x ./node_modules/.bin/vite ]; then
  echo "Dependencies are not installed: run 'pnpm install' in $PWD first" >&2
  exit 1
fi
HOST="${OPENUI_HOST:-$(tailscale ip -4 2>/dev/null | head -1)}"
HOST="${HOST:-127.0.0.1}"
# Exact port match only (a substring grep would also hit 51730-51739), and
# kill only a process that is actually vite.
PID=$(ss -tlnp 'sport = :5173' 2>/dev/null | grep -oP "pid=\K[0-9]+" | head -1)
if [ -n "$PID" ] && tr '\0' ' ' < "/proc/$PID/cmdline" 2>/dev/null | grep -q 'vite'; then
  kill "$PID"
  sleep 2
fi
KEY=$(grep -E "^OPENAI_API_KEY=" ~/super-anything/ui/.env.local | head -1 | cut -d= -f2-)
TOK=$(cat ~/.config/ember-proxy/token)
if [ -z "$KEY" ] || [ -z "$TOK" ]; then
  echo "Missing key material — aborting launch" >&2
  exit 1
fi
# Optional: the user's own OpenCode Zen key, when they have seated one.
ZENKEY=""
if [ -f ~/.config/opencode-zen/key ]; then
  ZENKEY=$(cat ~/.config/opencode-zen/key)
fi
LOG_DIR="$HERE/../logs"
mkdir -p "$LOG_DIR"
LOG="$LOG_DIR/openui-svelte.log"
( umask 077; : >> "$LOG" )
THESYS_API_KEY="$KEY" EMBER_PROXY_TOKEN="$TOK" OPENCODE_API_KEY="$ZENKEY" setsid nohup ./node_modules/.bin/vite dev --host "$HOST" --port 5173 >> "$LOG" 2>&1 &
echo "OpenUI starting on http://$HOST:5173 (log: $LOG)"
