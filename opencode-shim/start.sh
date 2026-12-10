#!/usr/bin/env bash
# Launch the OpenCode shim (127.0.0.1:3460) detached, from this folder, Node 22 via nvm.
cd "$(dirname "$0")"
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh" >/dev/null 2>&1
setsid nohup node shim.mjs >> shim.out.log 2>&1 &
echo "shim launched, pid $!"
