#!/bin/bash
# node-kit watchdog (any Linux distro): health-check the Code Mode gateway
# chain AND the DeepSeek harness web app; restore what's down.
# Lives in <node-dir>/run/ — all paths are relative to that install dir,
# nothing is distro- or host-specific.
# Rules carried from the original watchdogs:
#  - gateway health = upstream 401 on 8765 AND gateway /health ok:true (both;
#    /health alone answers ok even with the upstream dead — never trust it solo)
#  - harness health = $HARNESS_HOST:3080 answers 401 (token gate) or 200
#  - launched children carry 9>&- so they never inherit the flock fd
#  - safe to run while UP: checks and exits OK
# Optional components: the upstream (pc-agent/) and harness (harness/) are
# restored only when their directories exist in the node dir; a gateway-only
# node still gets its gateway restored (against an upstream managed elsewhere).
set -u
BASE="$(cd "$(dirname "$0")/.." && pwd)"
RUN=$BASE/run
LOG=$RUN/watchdog.log
LOCK=$RUN/watchdog.lock
HARNESS_HOST="${NODE_HARNESS_HOST:-127.0.0.1}"
NODE_BIN="$(command -v node || true)"
[ -x "$BASE/node/bin/node" ] && NODE_BIN="$BASE/node/bin/node"
exec 9>"$LOCK"
flock -n 9 || { echo "watchdog already running, exiting"; exit 0; }
TS=$(date -u +%FT%TZ)
STATUS="OK"

# --- gateway chain ---
UPSTREAM=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 http://127.0.0.1:8765/ 2>/dev/null)
HEALTH=$(curl -s --max-time 5 http://127.0.0.1:8091/health 2>&1)
if [ "$UPSTREAM" = "401" ] && printf '%s' "$HEALTH" | grep -q '"ok":true'; then
  :
else
  echo "$TS DOWN upstream=$UPSTREAM health=$HEALTH - restoring gateway chain" >> "$LOG"
  if [ -f "$BASE/pc-agent/server.py" ] && [ -x "$BASE/venv/bin/python" ]; then
    pkill -f "pc-agent/server.py" 2>/dev/null || true
    sleep 1
    cd "$RUN"
    APPDATA=$RUN PC_BRIDGE_PROFILE_ROOT=$HOME nohup $BASE/venv/bin/python $BASE/pc-agent/server.py >> alterego.log 2>&1 9>&- &
    CODE=""
    for i in $(seq 1 30); do
      CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 http://127.0.0.1:8765/ 2>/dev/null)
      [ "$CODE" = "401" ] && break
      sleep 1
    done
    if [ "$CODE" != "401" ]; then
      echo "$TS RESTORE_FAIL upstream never answered 401" >> "$LOG"
      echo "FAIL: upstream never answered 401"
      exit 1
    fi
  fi
  pkill -f "gateway.mjs" 2>/dev/null || true
  sleep 1
  cd $BASE/gateway
  CODEMODE_TOKEN_FILE=$RUN/token.txt CODEMODE_NATIVE_CATALOG=$BASE/catalog/catalog-compact.json CODEMODE_ENGAGEMENTS=$RUN/engagements.json CODEMODE_GATEWAY_TOKEN_FILE=$RUN/gateway-token.txt CODEMODE_AUDIT_LOG=$RUN/audit.log NODE_TOOL_PREFIX=${NODE_TOOL_PREFIX:-node_} nohup "$NODE_BIN" gateway.mjs >> "$RUN/gateway.log" 2>&1 9>&- &
  sleep 3
  HEALTH2=$(curl -s --max-time 5 http://127.0.0.1:8091/health 2>&1)
  if printf '%s' "$HEALTH2" | grep -q '"ok":true'; then
    echo "$TS RESTORED gateway $HEALTH2" >> "$LOG"
    STATUS="RESTORED"
  else
    echo "$TS RESTORE_FAIL gateway health=$HEALTH2" >> "$LOG"
    echo "FAIL: gateway health=$HEALTH2"
    exit 1
  fi
fi

# --- harness web app (only when a harness tree is installed on this node) ---
if [ -d "$BASE/harness" ]; then
  HCODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 http://$HARNESS_HOST:3080/ 2>/dev/null)
  if [ "$HCODE" = "401" ] || [ "$HCODE" = "200" ]; then
    :
  else
    echo "$TS HARNESS_DOWN code=$HCODE - relaunching" >> "$LOG"
    pkill -f "bin.ts web" 2>/dev/null || true
    sleep 1
    cd $BASE/harness
    DSH_HOME=$BASE/dsh-home PATH=$(dirname "$NODE_BIN"):$PATH NODE_MCP_TOKEN=$(cat $RUN/gateway-token.txt) setsid nohup "$NODE_BIN" --import tsx/esm apps/cli/src/bin.ts web --no-open --host $HARNESS_HOST >> $BASE/dsh-web.log 2>&1 9>&- < /dev/null &
    HCODE=""
    for i in $(seq 1 45); do
      HCODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 http://$HARNESS_HOST:3080/ 2>/dev/null)
      { [ "$HCODE" = "401" ] || [ "$HCODE" = "200" ]; } && break
      sleep 2
    done
    if [ "$HCODE" = "401" ] || [ "$HCODE" = "200" ]; then
      echo "$TS HARNESS_RESTORED code=$HCODE" >> "$LOG"
      STATUS="RESTORED"
    else
      echo "$TS HARNESS_RESTORE_FAIL code=$HCODE" >> "$LOG"
      echo "FAIL: harness never answered (code=$HCODE)"
      exit 1
    fi
  fi
fi

echo "$TS $STATUS" >> "$LOG"
echo "$STATUS"
