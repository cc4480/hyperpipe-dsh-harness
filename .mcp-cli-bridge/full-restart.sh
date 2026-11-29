#!/usr/bin/env bash
# Full teardown of app + harnesses + gateway, then relaunch app and web UI.
set -u
L=/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3/.mcp-cli-bridge/full-restart.log
exec >>"$L" 2>&1
echo "=== full restart $(date -Iseconds) ==="

echo '[1] stop web ui'
systemctl --user stop dsh-web.service

echo '[2] stop subprocess scopes'
for s in $(systemctl --user list-units --all --no-legend 'dsh-subprocess-*' | awk '{print $1}'); do systemctl --user stop "$s"; done

echo '[3] kill harness + gateway'
pkill -f 'dsh/lib/bin.js' || true
pkill -f 'codemode/server.js' || true
sleep 1

echo '[4] stop app unit and procs'
systemctl --user stop 'app-deepai\x2dcode@5d2285b495c646c4be9752d61fa9ef0c.service' || true
pkill -f '^/opt/DeepAI Code/deepai-code' || true
pkill -f 'chrome_crashpad_handler' || true
sleep 3
echo "remaining: $(pgrep -cf 'deepai-code|dsh/lib/bin.js|codemode/server.js')"

echo '[5] relaunch app'
systemctl --user reset-failed 'app-deepai\x2dcode@5d2285b495c646c4be9752d61fa9ef0c.service' 2>/dev/null || true
if systemctl --user start 'app-deepai\x2dcode@5d2285b495c646c4be9752d61fa9ef0c.service'; then echo 'app unit started'; else
  echo 'unit start failed, falling back to direct launch'
  systemd-run --user --collect --unit="deepai-code-manual-$(date +%s)" --setenv=DISPLAY=:0 --setenv=WAYLAND_DISPLAY=wayland-0 --setenv=XDG_RUNTIME_DIR=/run/user/1000 --setenv=DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/1000/bus -- "/opt/DeepAI Code/deepai-code"
fi
sleep 20
echo "app pid: $(pgrep -f '^/opt/DeepAI Code/deepai-code$' | head -1)"

echo '[6] start web ui'
systemctl --user start dsh-web.service || true
sleep 8
echo "web: $(systemctl --user is-active dsh-web.service)"
echo "http: $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:7777/)"
echo '=== done ==='
