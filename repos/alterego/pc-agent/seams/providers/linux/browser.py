"""Linux browser group: CDP against a local Chrome/Chromium.

The CDP client is platform-neutral; only Chrome discovery and the profile
location were Windows paths. Patch both before re-exporting the tools.
"""
import os
import shutil
from pathlib import Path

import chrome_cdp

from seams.providers.linux import PROFILE_ROOT, reexport
from seams.providers.windows import browser as _impl


def _find_chrome():
    for name in ("google-chrome", "google-chrome-stable", "chromium",
                 "chromium-browser"):
        path = shutil.which(name)
        if path:
            return path
    return None


def _data_home() -> Path:
    return Path(os.environ.get("XDG_DATA_HOME") or
                (Path(PROFILE_ROOT) / ".local" / "share"))


def _default_profile_dir() -> str:
    return str(_data_home() / "alterego" / "cdp-profiles" / "presentation")


def _real_profile_dir() -> str:
    return str(Path(PROFILE_ROOT) / ".config" / "google-chrome")


chrome_cdp.find_chrome = _find_chrome
chrome_cdp.default_profile_dir = _default_profile_dir
chrome_cdp.real_chrome_profile_dir = _real_profile_dir

TOOL_MAP = reexport(_impl, "browser")
