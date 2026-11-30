"""Linux misc: memory, events, watches, dashboard, tool discovery.

Re-exported from the shared module, with the memory archive moved to the
XDG data dir (the Linux analogue of %APPDATA%). Windows-only checks
(Defender exclusions) report a warning instead of failing.
"""
import os
from pathlib import Path

from seams.providers.linux import PROFILE_ROOT, reexport
from seams.providers.windows import misc as _impl


def _memory_dir() -> Path:
    override = os.environ.get("PC_BRIDGE_MEMORY_DIR")
    if override:
        return Path(override)
    data = os.environ.get("XDG_DATA_HOME") or (
        Path(PROFILE_ROOT) / ".local" / "share")
    return Path(data) / "pc-mcp-bridge" / "memory"


_impl._memory_dir = _memory_dir

TOOL_MAP = reexport(_impl, "misc")
