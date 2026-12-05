#!/bin/bash
# Start the OpenUI Svelte app with its server-side keys loaded from their
# on-box homes. Always launch the app through this script — a bare
# "vite dev" has no THESYS_API_KEY and the app will ask for an API key.
# Node 24 is REQUIRED: the harness lane spawns its SDK child under
# process.execPath, and the child dies instantly under Node 20.
export PATH="$HOME/.nvm/versions/node/v24.22.3/bin:$PATH"
cd ~/openui-standalone/examples/app-frameworks/svelte || exit 1
PID=$(ss -tlnp 2>/dev/null | grep ":5173" | grep -oP "pid=\K[0-9]+" | head -1)
if [ -n "$PID" ]; then
  kill $PID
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
THESYS_API_KEY="$KEY" EMBER_PROXY_TOKEN="$TOK" OPENCODE_API_KEY="$ZENKEY" setsid nohup ./node_modules/.bin/vite dev --host --port 5173 > /tmp/openui-svelte.log 2>&1 &
echo "OpenUI starting on :5173"
