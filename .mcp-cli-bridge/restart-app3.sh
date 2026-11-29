#!/usr/bin/env bash
# Restart the DeepAI Code app, then prove it booted with the harness UI up front.
set -u
cd /home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge
L=/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/restart.log
echo "=== restart $(date -Iseconds) ===" >>"$L"
U=app-deepai\\x2dcode@c218dbc98eec4999b600c28310f99323.service
systemctl --user stop "$U" >>"$L" 2>&1
pkill -f '^/opt/DeepAI Code/deepai-code' 2>/dev/null
sleep 2
ARGS=()
while IFS= read -r line; do [ -n "$line" ] && ARGS+=("--setenv=$line"); done < app.env
[[ ${#ARGS[@]} -eq 0 ]] && ARGS=()
systemd-run --user --collect --unit="deepai-code-app-$(date +%s)" "${ARGS[@]}" -- "/opt/DeepAI Code/deepai-code" >>"$L" 2>&1
sleep 12
echo "app pid: $(pgrep -f '^/opt/DeepAI Code/deepai-code' | head -1)" >>"$L"
export DISPLAY=:0 XAUTHORITY=$(ls /run/user/1000/xauth_* 2>/dev/null | head -1)
xdotool search --name "DeepAI Code" 2>/dev/null | head -3 >>"$L"
xdotool search --name "DeepAI Code" 2>/dev/null | head -1 | xargs -r -I{} xdotool windowactivate --sync {} 2>>"$L"
sleep 3
import -window root /home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/boot-check.png 2>>"$L" || scrot /home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/boot-check.png 2>>"$L"
echo "gateway: $(pgrep -af 'codemode/server.js' | grep -v bash | head -1)" >>"$L"
echo "=== done ===" >>"$L"
