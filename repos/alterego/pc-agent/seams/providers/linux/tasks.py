"""Linux task store: platform-neutral, re-exported from the shared module."""
from seams.providers.linux import reexport
from seams.providers.windows import tasks as _impl

TOOL_MAP = reexport(_impl, "tasks")
