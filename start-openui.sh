#!/bin/bash
# Start the OpenUI Svelte app with its server-side keys loaded from their
# on-box homes. Always launch the app through this script. Model-agnostic:
# no OpenAI account is required — the app runs on the owner's own
# OpenAI-compatible endpoint (Qwen token-plan), the free opencode models via
# the local shim, or any optional hosted lane whose key is seated.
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
# Wait briefly for tailscale at boot: a service start during a network flap
# otherwise binds loopback forever and the GUI iframe cannot reach the app.
HOST="${OPENUI_HOST:-}"
if [ -z "$HOST" ]; then
  for _ in $(seq 1 15); do
    HOST=$(tailscale ip -4 2>/dev/null | head -1)
    [ -n "$HOST" ] && break
    sleep 2
  done
fi
HOST="${HOST:-127.0.0.1}"
# Exact port match only (a substring grep would also hit 51730-51739), and
# kill only a process that is actually vite.
PID=$(ss -tlnp 'sport = :5173' 2>/dev/null | grep -oP "pid=\K[0-9]+" | head -1)
if [ -n "$PID" ] && tr '\0' ' ' < "/proc/$PID/cmdline" 2>/dev/null | grep -q 'vite'; then
  kill "$PID"
  sleep 2
fi
# --- Key material: every hosted lane is OPTIONAL (model-agnostic) -----------
# Thesys: only from the app's own .env.local (vite also auto-loads it) or the
# environment. An OpenAI key is NOT a Thesys key and is never used as one.
THESYS_KEY="${THESYS_API_KEY:-}"
APP_ENV="$HERE/examples/app-frameworks/svelte/.env.local"
if [ -z "$THESYS_KEY" ] && [ -f "$APP_ENV" ]; then
  THESYS_KEY=$(grep -E "^THESYS_API_KEY=" "$APP_ENV" | head -1 | cut -d= -f2-)
fi
# Ember proxy token: optional; the lane stays disabled when unseated.
TOK=""
if [ -f "$HOME/.config/ember-proxy/token" ]; then
  TOK=$(cat "$HOME/.config/ember-proxy/token")
fi
# Optional: the user's own OpenCode Zen key, when they have seated one.
ZENKEY=""
if [ -f "$HOME/.config/opencode-zen/key" ]; then
  ZENKEY=$(cat "$HOME/.config/opencode-zen/key")
fi
# Generic OpenAI-compatible lane: reuse the owner's existing provider env
# (Qwen token-plan on this box). Values are exported, never printed.
OWNER_ENV="$HOME/super-anything/ui/.env.local"
if [ -f "$OWNER_ENV" ]; then
  for var in QWEN_API_KEY QWEN_BASE_URL OPENAI_BASE_URL OPENAI_MODEL OPENAI_API_KEY; do
    if [ -z "${!var:-}" ]; then
      val=$(grep -E "^$var=" "$OWNER_ENV" | head -1 | cut -d= -f2-)
      if [ -n "$val" ]; then export "$var=$val"; fi
    fi
  done
fi
# Zen lane: the hyperpipe opencode shim is the OpenAI-compatible bridge on
# this box (same free models the standalone :8093 adapter served).
export OPENUI_ZEN_BASE_URL="${OPENUI_ZEN_BASE_URL:-http://127.0.0.1:3460/v1}"
# Harness lane wiring (optional lane; needs a dsh profile bundling dsh-sdk-app).
export OPENUI_DSH_SDK_PATH="${OPENUI_DSH_SDK_PATH:-$HERE/../hyperpipe-dsh-harness/packages/sdk/client/lib/index.js}"
export OPENUI_DSH_WORKSPACE="${OPENUI_DSH_WORKSPACE:-$HERE/../openui-workspace}"
# Require at least ONE usable lane — never a specific vendor.
COMPAT_OK=""
if [ -n "${OPENUI_COMPAT_API_KEY:-${QWEN_API_KEY:-${OPENAI_API_KEY:-}}}" ] && [ -n "${OPENUI_COMPAT_BASE_URL:-${QWEN_BASE_URL:-${OPENAI_BASE_URL:-}}}" ]; then
  COMPAT_OK=1
fi
ZEN_OK=""
if curl -s -o /dev/null --max-time 2 "http://127.0.0.1:3460/health"; then ZEN_OK=1; fi
if [ -z "$THESYS_KEY" ] && [ -z "$TOK" ] && [ -z "$COMPAT_OK" ] && [ -z "$ZEN_OK" ]; then
  echo "No usable model lane: seat a Thesys key (app .env.local), an ember token," >&2
  echo "an OpenAI-compatible endpoint (QWEN_API_KEY+QWEN_BASE_URL or OPENUI_COMPAT_*)," >&2
  echo "or start the opencode shim (hyperpipe-opencode-shim service)." >&2
  exit 1
fi
LOG_DIR="$HERE/../logs"
mkdir -p "$LOG_DIR"
LOG="$LOG_DIR/openui-svelte.log"
( umask 077; : >> "$LOG" )
if [ "${OPENUI_FOREGROUND:-}" = "1" ]; then
  # Service mode: stay in the foreground so systemd supervises the process.
  echo "OpenUI starting on http://$HOST:5173 (foreground, journal-logged)"
  exec env THESYS_API_KEY="$THESYS_KEY" EMBER_PROXY_TOKEN="$TOK" OPENCODE_API_KEY="$ZENKEY" ./node_modules/.bin/vite dev --host "$HOST" --port 5173
fi
THESYS_API_KEY="$THESYS_KEY" EMBER_PROXY_TOKEN="$TOK" OPENCODE_API_KEY="$ZENKEY" setsid nohup ./node_modules/.bin/vite dev --host "$HOST" --port 5173 >> "$LOG" 2>&1 &
echo "OpenUI starting on http://$HOST:5173 (log: $LOG)"
