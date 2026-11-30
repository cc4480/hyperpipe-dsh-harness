"""Linux macros: tool-call recording/replay, platform-neutral."""
from seams.providers.linux import reexport
from seams.providers.windows import macros as _impl

TOOL_MAP = reexport(_impl, "macros")
