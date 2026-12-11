#!/usr/bin/env bash
# Hyperpipe DSH launcher (audit L1, 2026-12-11).
# Idempotent START of the app's systemd user services (never restart), then
# open the web GUI. Safe to click repeatedly; running services are untouched.
set -euo pipefail

services=(hyperpipe-opencode hyperpipe-opencode-shim hyperpipe-dsh-web hyperpipe-openui)
for s in "${services[@]}"; do
  systemctl --user start "$s"
done

# Wait until the web app answers on loopback (any HTTP status = bound).
for _ in $(seq 1 30); do
  if curl -s -o /dev/null http://127.0.0.1:3080/; then break; fi
  sleep 1
done

xdg-open http://127.0.0.1:3080/ >/dev/null 2>&1 || true
