#!/bin/bash
# Runs from a transient systemd unit, so it survives the app it kills.
export XDG_RUNTIME_DIR=/run/user/1000
export DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/1000/bus
exec >>"/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/restart.log" 2>&1
echo "=== restart $(date -Is) ==="
U=$(systemctl --user list-units --type=service --no-pager --plain | awk "/DeepAI Code/{print \$1; exit}")
echo "unit=$U"
systemctl --user stop "$U" 2>/dev/null
sleep 3
pkill -f "^/opt/DeepAI Code/deepai-code" 2>/dev/null
sleep 1
ARGS=()
while IFS= read -r line; do [ -n "$line" ] && ARGS+=("--setenv=$line"); done < "/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/app.env"
echo "env vars: ${#ARGS[@]}"
systemd-run --user --collect --unit="deepai-code-app-$(date +%s)" "${ARGS[@]}" -- "/opt/DeepAI Code/deepai-code"
sleep 12
echo "app now:"
pgrep -af "^/opt/DeepAI Code/deepai-code$"
echo "=== done ==="
