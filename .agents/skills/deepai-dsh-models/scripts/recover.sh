#!/usr/bin/env bash
# Recover the DeepAI Code -> DSH web model bridge after an app/PC restart.
# Idempotent: safe to run when everything is already healthy.
set -euo pipefail

HOME_DIR=/home/celos
DEPLOY="$HOME_DIR/super-anything/deploy/remote-access/bin"
INSTALL="$DEPLOY/dsh-deepai-install"
REFRESHER="$HOME_DIR/.local/bin/dsh-deepai-token-refresh"
MIRROR="$HOME_DIR/.local/bin/dsh-deepai-mirror-nextgen"
WATCHDOG="$HOME_DIR/.local/bin/deepai-watchdog"
DSH_LAUNCHER="$HOME_DIR/.local/bin/dsh-nextgen-web"
VERIFY="$HOME_DIR/.agents/skills/deepai-dsh-models/scripts/verify-dsh-deepai.py"
STATE="$HOME_DIR/super-anything/.dsh-standalone/home/.deepai-transport.json"
URL_FILE="$HOME_DIR/src/best-dsh/.dsh-home/login-url.txt"
DO_PROMPT=0
[ "${1:-}" = "--prompt" ] && DO_PROMPT=1

say() { printf '%s\n' "$*"; }
app_running() { pgrep -f '^/opt/DeepAI Code/deepai-code' >/dev/null 2>&1; }

say "1/5 installing/ensuring the automatic units and services"
[ -x "$INSTALL" ] || { say "ERROR: installer missing at $INSTALL" >&2; exit 1; }
"$INSTALL"

# If an older manual launch is still alive, hand it over to the service so
# Restart=always and reboot enablement are authoritative from now on.
if ! systemctl --user is-active --quiet deepai-code.service; then
  if app_running; then
    say "taking over manually launched DeepAI Code under deepai-code.service"
    pkill -TERM -f '^/opt/DeepAI Code/deepai-code' 2>/dev/null || true
    for _ in $(seq 1 15); do
      app_running || break
      sleep 1
    done
  fi
  systemctl --user start deepai-code.service
fi

say "2/5 waiting for DeepAI Code and its transport"
for _ in $(seq 1 45); do
  systemctl --user is-active --quiet deepai-code.service && app_running && \
    ss -ltnp 2>/dev/null | grep -q 'deepai-code' && break
  sleep 1
done
if ! systemctl --user is-active --quiet deepai-code.service || ! app_running; then
  say "ERROR: deepai-code.service is not running; see journalctl --user -u deepai-code.service" >&2
  exit 1
fi

say "3/5 refreshing and mirroring the transport token"
ok=0
for _ in $(seq 1 30); do
  if systemctl --user start dsh-deepai-token.service >/dev/null 2>&1 \
     && "$WATCHDOG" >/dev/null 2>&1; then
    ok=1
    break
  fi
  sleep 2
done
if [ "$ok" != "1" ]; then
  say "service start did not confirm token; trying direct helpers"
  "$REFRESHER" || true
  "$MIRROR" || true
  if ! "$WATCHDOG"; then
    say "ERROR: token still not accepted; see journalctl --user -u dsh-deepai-token.service" >&2
    exit 1
  fi
fi
systemctl --user is-active --quiet dsh-deepai-token.timer
systemctl --user is-active --quiet dsh-deepai-transport-relay.service
say "token accepted; relay active; state: $(cat "$STATE")"

say "4/5 ensuring DSH web is running under dsh-nextgen-web.service"
if ! systemctl --user is-active --quiet dsh-nextgen-web.service ||
   ! ss -ltn 2>/dev/null | grep -q ':7790 ' ||
   [ ! -s "$URL_FILE" ]; then
  say "starting/restarting DSH web on :7790 (login URL saved to login-url.txt)"
  "$DSH_LAUNCHER" --restart >/dev/null
else
  say "DSH web already active on :7790 under dsh-nextgen-web.service"
fi

say "5/5 checking automation drift and verifying DSH DeepAI models"
"$INSTALL" --check
if [ "$DO_PROMPT" = "1" ]; then
  python3 "$VERIFY" --prompt
else
  python3 "$VERIFY"
fi
say "recovery: OK"
