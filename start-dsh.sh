#!/usr/bin/env bash
# Start the HyperPipe dsh web app only after the native setup passes its preflight, then sign the browser in by itself.
# The access token is never printed: the browser opens the signed link once, gets a 30-day cookie (kept across restarts),
# and lands on the plain address. If the app already runs, this only signs the browser in again.
# Usage: ./start-dsh.sh [port]   (default 3080)
set -euo pipefail
PORT="${1:-3080}"
HERE=/home/celos/hyperpipe-dsh
REPO=$HERE/deepseek-harness
LOG=$HERE/web-$PORT.log
PLAIN="http://127.0.0.1:$PORT"

sign_in() {
  local url
  url=$(grep -m1 "^dsh web: " "$LOG" | sed 's/^dsh web: //')
  if [ -n "$url" ] && [ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]; then
    xdg-open "$url" >/dev/null 2>&1 &
    echo "Opened $PLAIN in your browser, signed in."
  else
    echo "dsh is at $PLAIN (no display found to open it)."
  fi
}

source "$HOME/.nvm/nvm.sh" >/dev/null 2>&1
nvm use 24.22.3 >/dev/null
cd "$REPO"

if ss -ltn | grep -q "127.0.0.1:$PORT "; then
  echo "dsh already runs on $PORT."
  sign_in
  exit 0
fi

echo "== preflight"
if ! node --import tsx/esm "$HERE/preflight.mjs"; then
  echo "Preflight failed; dsh not started. Details: $HERE/preflight-report.json" >&2
  exit 1
fi

echo "== starting dsh web on $PORT"
nohup node --import tsx/esm apps/cli/src/bin.ts web --no-open --host 127.0.0.1 --port "$PORT" > "$LOG" 2>&1 &
PID=$!
chmod 600 "$LOG"
for _ in $(seq 1 90); do
  if grep -q "^dsh web:" "$LOG" 2>/dev/null; then
    if grep -q "startup failed\|Failed plugins" "$LOG"; then echo "dsh reported plugin failures; see $LOG" >&2; exit 1; fi
    echo "pid=$PID"
    sign_in
    exit 0
  fi
  kill -0 "$PID" 2>/dev/null || { echo "dsh exited during startup; see $LOG" >&2; exit 1; }
  sleep 2
done
echo "dsh did not report ready within 180s; see $LOG" >&2
exit 1
