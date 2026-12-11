"""Linux files group: file create/edit/delete/copy/move/info.

The shared implementation is pure pathlib + hashlib + the approval gate,
so it is the same code on both platforms; only the approval dialog differs.
"""
from seams.providers.linux import reexport
from seams.providers.windows import files as _impl

TOOL_MAP = reexport(_impl, "files")
