#!/usr/bin/env bash
# Stop the Anything UI service. DeepAI Code is left running on purpose: this app is
# the source of the model proxy and token, and it belongs to the user, not to this launcher.
set -uo pipefail
systemctl --user stop dsh-web
command -v notify-send >/dev/null 2>&1 && notify-send -i dialog-information "Anything" "UI stopped (DeepAI Code left running)"
