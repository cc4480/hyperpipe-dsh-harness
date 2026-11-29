#!/bin/bash
# Detached restart: give the current turn time to finish, then relaunch the app.
sleep 20
LOG=/tmp/deepai-restart.log
exec >>"$LOG" 2>&1
echo "=== restart $(date -Is) ==="
MAIN=$(pgrep -f "^/opt/DeepAI Code/deepai-code$" | head -1)
echo "main pid: ${MAIN:-none}"
if [ -n "$MAIN" ]; then kill -TERM "$MAIN"; fi
for i in $(seq 1 40); do
  if [ -z "$MAIN" ] || ! kill -0 "$MAIN" 2>/dev/null; then break; fi
  sleep 0.5
done
if [ -n "$MAIN" ]; then kill -KILL "$MAIN" 2>/dev/null; fi
pkill -f "/opt/DeepAI Code/deepai-code --type=" 2>/dev/null
sleep 2
export DISPLAY=:0
export WAYLAND_DISPLAY=wayland-0
export XDG_RUNTIME_DIR=/run/user/1000
export DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/1000/bus
export XAUTHORITY=/run/user/1000/xauth_hzTfwN
cd /home/celos || cd /
setsid nohup "/opt/DeepAI Code/deepai-code" >>"$LOG" 2>&1 < /dev/null &
sleep 12
echo "after relaunch:"
pgrep -af "^/opt/DeepAI Code/deepai-code" | head -3
echo "=== done ==="
