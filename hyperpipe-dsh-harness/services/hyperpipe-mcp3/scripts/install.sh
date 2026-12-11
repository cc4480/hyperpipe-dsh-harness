#!/usr/bin/env bash
# HyperPipe-MCP3 sidecar install / boundary check entrypoint.
#
#   scripts/install.sh --check        # default: verify boundary + worker handshake smoke
#   scripts/install.sh --venv DIR     # create a venv and install this package into it
#   scripts/install.sh --print-paths  # emit the two values the TS host needs
#
# The sidecar has zero third-party dependencies, so installing never touches the
# network unless you pass --venv (which only needs pip's local wheel path).
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$(cd "$here/.." && pwd)"
python="${HYPERPIPE_PYTHON:-python3}"

usage() {
  sed -n '2,10p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
}

run_check() {
  echo "hyperpipe-mcp3: $("$python" --version 2>&1) at $(command -v "$python")"
  "$python" "$here/verify_vendored.py"
  "$python" "$root/tests/smoke_worker.py"
}

print_paths() {
  # Values consumed by packages/hyperpipe/sandbox (Config.pythonPath / workerPath).
  echo "HYPERPIPE_PYTHON=$(command -v "$python")"
  echo "HYPERPIPE_WORKER=$root/hyperpipe_worker.py"
  echo "HYPERPIPE_SIDECAR_ROOT=$root"
}

case "${1:---check}" in
  --check|-c)
    run_check
    ;;
  --print-paths|-p)
    print_paths
    ;;
  --venv)
    [ -n "${2:-}" ] || { echo "install.sh: --venv needs a directory" >&2; exit 2; }
    venv="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"
    "$python" -m venv "$venv"
    "$venv/bin/python" -m pip install --no-index --no-build-isolation --quiet "$root"
    "$venv/bin/python" - "$root" <<'PY'
import sys, pathlib
root = pathlib.Path(sys.argv[1])
sys.path.insert(0, str(root))
import hyperpipe_mcp3
from hyperpipe_mcp3 import sandbox_os
print(f"installed hyperpipe-mcp3 v{hyperpipe_mcp3.__version__ if hasattr(hyperpipe_mcp3, '__version__') else '0.3.0'}"
      f" confinement={sandbox_os.detect_confinement_mode()}")
PY
    echo "hyperpipe-mcp3: installed into $venv"
    ;;
  --help|-h)
    usage
    ;;
  *)
    echo "install.sh: unknown option $1" >&2
    usage >&2
    exit 2
    ;;
esac
