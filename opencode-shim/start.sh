#!/usr/bin/env bash
# Launch the OpenCode shim (127.0.0.1:3460) through its systemd user unit, so
# there is one launcher and one process: a second copy started by hand would
# only lose the race for port 3460. The unit also starts the OpenCode server
# it depends on. Logs: journalctl --user -u hyperpipe-opencode-shim -f
set -euo pipefail
systemctl --user reset-failed hyperpipe-opencode.service hyperpipe-opencode-shim.service 2>/dev/null || true
systemctl --user start hyperpipe-opencode-shim.service
echo "shim started: $(systemctl --user show -p MainPID --value hyperpipe-opencode-shim.service | sed 's/^/pid /')"
