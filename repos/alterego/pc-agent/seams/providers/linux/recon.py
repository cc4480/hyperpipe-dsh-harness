"""Linux recon: pure stdlib network probes (DNS/TLS/TCP/HTTP)."""
from seams.providers.linux import reexport
from seams.providers.windows import recon as _impl

TOOL_MAP = reexport(_impl, "recon")
