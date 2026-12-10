#!/usr/bin/env bash
# Start everything the "anything" dsh UI needs, then open it.
# Pieces:
#   - DeepAI Code desktop app: owns the model transport (random loopback port + token)
#   - dsh-deepai-relay: one stable address (127.0.0.1:39949) in front of that transport
#   - dsh-deepai-token-refresh: finds the live port and token, seeds the relay
#   - dsh-web.service (systemd --user): UI on 127.0.0.1:7777, orchestrator API on 127.0.0.1:9401
#   - dsh-lan-bridge: the same UI on this machine's LAN address, so a phone can reach it
set -uo pipefail

# The dsh helper binaries live next to the user's local binaries. A checkout
# that keeps them elsewhere (or installs them on PATH) can point DSH_BIN_DIR at
# that folder; nothing here may hardcode one person's home directory.
DSH_BIN_DIR="${DSH_BIN_DIR:-$HOME/.local/bin}"
dsh_helper() {
  local name=$1 candidate
  candidate="$DSH_BIN_DIR/$name"
  if [ -x "$candidate" ]; then printf '%s\n' "$candidate"; return 0; fi
  candidate=$(command -v "$name" 2>/dev/null) || return 1
  [ -n "$candidate" ] || return 1
  printf '%s\n' "$candidate"
}
ADDR_HELPER=$(dsh_helper dsh-remote-addresses || true)
TOKEN_REFRESH=$(dsh_helper dsh-deepai-token-refresh || true)

# Use a reachable address: it is also the address the UI advertises for phones,
# so the same page then offers a working remote-connection link. Tailscale wins
# because it keeps working off the home network. Right after login the network
# may still be coming up, so give it a moment.
LAN_ADDR=''
TS_ADDR=''
if [ -n "$ADDR_HELPER" ]; then
  for _ in $(seq 1 15); do
    LAN_ADDR=''
    TS_ADDR=''
    while read -r label addr; do
      case "$label" in
        lan) LAN_ADDR=$addr ;;
        tailscale) TS_ADDR=$addr ;;
      esac
    done < <("$ADDR_HELPER" 2>/dev/null)
    [ -n "$LAN_ADDR$TS_ADDR" ] && break
    sleep 2
  done
fi
APP_URL="http://${TS_ADDR:-${LAN_ADDR:-127.0.0.1}}:7777"
LOG_DIR="${XDG_STATE_HOME:-$HOME/.local/state}/anything"
LOG="$LOG_DIR/start.log"
mkdir -p "$LOG_DIR"

say() { printf '%s %s\n' "$(date '+%F %T')" "$*" >>"$LOG"; }

# One launcher at a time: clicking both icons should not open the UI twice.
exec 9>"${XDG_RUNTIME_DIR:-/tmp}/anything-start-${UID}.lock"
if ! flock -n 9; then
  say "another launch is already in progress; leaving it alone"
  exit 0
fi

app_running() { pgrep -f '/opt/DeepAI Code/deepai-code' >/dev/null 2>&1; }

wait_port() {
  local pattern=$1 seconds=$2 deadline
  deadline=$(( $(date +%s) + seconds ))
  while [ "$(date +%s)" -lt "$deadline" ]; do
    ss -ltn 2>/dev/null | grep -q "$pattern" && return 0
    sleep 1
  done
  return 1
}

fail() {
  say "FAIL: $*"
  command -v notify-send >/dev/null 2>&1 && notify-send -i dialog-error "Anything" "$*"
  exit 1
}

# 1. DeepAI Code: source of every hosted model. It may take a while on a cold start.
if ! app_running; then
  # The DeepAI Code icon may be starting it right now; give it a moment.
  for _ in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do
    sleep 1
    app_running && break
  done
fi
if ! app_running; then
  say "starting DeepAI Code"
  # Pinned build: never let the app auto-update itself. Clear ELECTRON_RUN_AS_NODE,
  # which this launcher can inherit from the DeepAI icon, or the app starts headless.
  T3CODE_DISABLE_AUTO_UPDATE=true setsid /usr/bin/env -u ELECTRON_RUN_AS_NODE \
    "/opt/DeepAI Code/deepai-code" 9>&- >/dev/null 2>&1 &
fi

# Feedback while the app boots (it can take a minute on a cold start).
if [ "${ANYTHING_NO_OPEN:-0}" != "1" ]; then
  command -v notify-send >/dev/null 2>&1 && notify-send -i applications-internet "Anything" "Starting DeepAI Code and the UI..."
fi

# 2. Point the relay at the app's current transport. Port and token are regenerated on
#    every app start, so this is the step that actually connects the models.
connected=0
refresh_out=
if [ -n "$TOKEN_REFRESH" ]; then
  deadline=$(( $(date +%s) + 240 ))
  while [ "$(date +%s)" -lt "$deadline" ]; do
    if refresh_out=$($TOKEN_REFRESH 2>&1); then
      connected=1
      break
    fi
    sleep 3
  done
fi
if [ "$connected" = "1" ]; then
  say "model relay connected: ${refresh_out:-current}"
elif [ -z "$TOKEN_REFRESH" ]; then
  say "warning: dsh-deepai-token-refresh not found in $DSH_BIN_DIR or PATH; models are unavailable"
  command -v notify-send >/dev/null 2>&1 && notify-send -i dialog-warning "Anything" "dsh-deepai-token-refresh is missing - models are unavailable"
else
  say "warning: DeepAI Code model transport did not come up; models would be unavailable"
  command -v notify-send >/dev/null 2>&1 && notify-send -i dialog-warning "Anything" "DeepAI Code is slow to start - models may be unavailable for a minute"
fi

# 3. Relay, dsh web app, orchestrator API. A running dsh-web keeps working across app
#    restarts because the relay, not dsh, carries the changing token.
if ! systemctl --user is-active --quiet dsh-deepai-relay; then
  say "starting dsh-deepai-relay"
  systemctl --user start dsh-deepai-relay >>"$LOG" 2>&1 || say "warning: relay did not start"
fi
if ! systemctl --user is-active --quiet dsh-web; then
  say "starting dsh-web.service"
  systemctl --user start dsh-web >>"$LOG" 2>&1 || fail "could not start dsh-web.service"
fi
wait_port "127.0.0.1:7777" 180 || fail "dsh-web did not open port 7777"
wait_port ":9401 " 60 || say "warning: orchestrator API on 9401 did not come up"
say "dsh web UI on 7777 is up"

# 4. Open the signed-in URL. The token appears once per dsh-web start, logged by
#    that very process: take it from the current MainPID only, so a restart's stale
#    token can never be handed to the browser.
#    WARNING: the token travels in the URL query (`/?token=...`), so on the
#    plaintext bridge it is visible to anything that can see the request
#    (browser history, journal/proxy logs). Fragment (`#token=`) delivery
#    would keep it out of server logs, but the harness web client only
#    honours `?token=` today — switching would break sign-in. Keep the
#    query flow until the client reads the fragment; prefer Tailscale
#    Serve HTTPS (see deploy/remote-access/README.md) so the token is not
#    sent in cleartext on the wire. Query tokens keep working regardless.
pid=$(systemctl --user show -p MainPID --value dsh-web)
token=''
for _ in $(seq 1 20); do
  token=$(journalctl --user -u dsh-web --no-pager -n 3000 2>/dev/null \
    | grep -e "dsh-web-serve\[$pid\]" -e "node\[$pid\]" \
    | grep -o 'token=[A-Za-z0-9_-]\{20,\}' | tail -1 | cut -d= -f2)
  [ -n "$token" ] && break
  sleep 1
done
if [ -n "${token:-}" ]; then
  url="$APP_URL/?token=$token"
else
  url="$APP_URL"
  say "warning: no start token found; opening the bare URL"
fi
say "opening $APP_URL"
if [ "${ANYTHING_NO_OPEN:-0}" != "1" ]; then
  xdg-open "$url" 9>&- >/dev/null 2>&1 || fail "could not open a browser"
  command -v notify-send >/dev/null 2>&1 && notify-send -i applications-internet "Anything" "UI is up at $APP_URL"
fi
say "done"
exit 0
