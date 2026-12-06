#!/usr/bin/env bash
# One-line-ish health report for the Anything UI stack.
set -uo pipefail
APP_URL=http://127.0.0.1:7777
LOG_DIR="${XDG_STATE_HOME:-$HOME/.local/state}/anything"
LOG="$LOG_DIR/status.log"
mkdir -p "$LOG_DIR"

port() { ss -ltn 2>/dev/null | grep -q ":$1 " && echo up || echo down; }
deepai=$(pgrep -f '/opt/DeepAI Code/deepai-code' >/dev/null 2>&1 && echo up || echo down)
web=$(systemctl --user is-active dsh-web 2>/dev/null || echo unknown)
report=$(printf 'DeepAI Code: %s\nmodel proxy 39949: %s\ndsh-web.service: %s\nUI 7777: %s\norchestrator 9401: %s' \
  "$deepai" "$(port 39949)" "$web" "$(port 7777)" "$(port 9401)")
printf '%s %s\n%s\n\n' "$(date '+%F %T')" "status" "$report" >>"$LOG"
command -v notify-send >/dev/null 2>&1 && notify-send -i dialog-information "Anything status" "$report"
printf '%s\n' "$report"
