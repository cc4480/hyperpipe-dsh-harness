#!/bin/bash
# Harness Updater — manual entry point.
#   run.sh check       version check only (writes status.json)
#   run.sh update      full pipeline: check -> stage -> prove -> apply
#                      (HARNESS_UPDATER_DRY_RUN=1 stops after the prove gate)
#   run.sh status      show status.json + timer state
#   run.sh line-build  rebuild the code-mode line artifact
#   run.sh stage|prove|apply <version>   individual phases
set -u
cd "$(dirname "$0")"
NODE=/home/celos/.nvm/versions/node/v22.23.5/bin/node
export PATH="/home/celos/.nvm/versions/node/v22.23.5/bin:$PATH"
case "${1:-status}" in
  check) exec $NODE check.mjs ;;
  update) exec $NODE update.mjs ;;
  stage) exec $NODE stage.mjs "${2:?version required}" ;;
  prove) exec $NODE prove.mjs "${2:?version required}" ;;
  apply) exec $NODE apply.mjs "${2:?version required}" ;;
  line-build) shift; exec $NODE line-build.mjs "$@" ;;
  status)
    cat status.json 2>/dev/null || echo "no status yet - run: run.sh check"
    echo "timer: $(systemctl --user is-enabled harness-updater.timer 2>/dev/null || echo unknown)/$(systemctl --user is-active harness-updater.timer 2>/dev/null || echo unknown)"
    ;;
  *) echo "usage: run.sh check|update|status|line-build|stage <v>|prove <v>|apply <v>" >&2; exit 64 ;;
esac
