"""Linux browser group: CDP against a local Chrome/Chromium.

The CDP client is platform-neutral; only Chrome discovery and the profile
location were Windows paths. Patch both before re-exporting the tools.

Two Linux-specific facts this provider fixes:

* The bridge runs as a systemd user service with no X/Wayland session, so
  a windowed Chrome exits at startup ("Missing X server"). Launches are
  therefore headless (`--headless=new`), which is also the no-popup
  contract the Windows seat uses.
* The `browser_*` tools used to re-export the Windows Edge seat, which has
  no Linux binary. They are implemented here on the same Chrome CDP
  session the `cdp_*` tools use, so both families share one browser.
"""
import os
import shutil
import subprocess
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

def _display_usable() -> bool:
    """True only when a windowed Chrome could actually open the display.

    The bridge inherits DISPLAY from the service environment but not the
    session's XAUTHORITY, so DISPLAY being set proves nothing: Chrome dies
    with "Authorization required, but no authorization protocol specified".
    Probe the server instead of trusting the variable; a headless launch is
    also the no-popup contract this hand is supposed to keep.
    """
    if os.environ.get("PC_BRIDGE_HEADFUL") == "1":
        return True
    if not (os.environ.get("DISPLAY") or os.environ.get("WAYLAND_DISPLAY")):
        return False
    try:
        probe = subprocess.run(["xdpyinfo"], capture_output=True, timeout=3)
        return probe.returncode == 0
    except (OSError, subprocess.SubprocessError):
        return False


if not _display_usable():
    chrome_cdp.EXTRA_FLAGS = ("--headless=new",)


def _approved(tool: str, summary: str) -> None:
    from approval import request_approval
    from tool_profiles import approval_tier
    if not request_approval(f"[{tool}]\n{summary}",
                            tier=approval_tier(tool), tool_name=tool):
        raise PermissionError("denied by local approval (or timed out)")


def _ensure_session(url_contains: str = "") -> None:
    """Attach to a live CDP browser, or launch one, exactly once.

    `url_contains` selects among open tabs when it matches; otherwise the
    current target stays active.
    """
    if chrome_cdp._session is None:
        try:
            chrome_cdp.connect()
        except chrome_cdp.CDPError:
            chrome_cdp.launch()
    if url_contains:
        for t in chrome_cdp.targets().get("targets", []):
            if url_contains in t.get("url", ""):
                chrome_cdp.targets(t["id"])
                break


# --- browser_* tools (Edge seat has no Linux binary) ----------------------

def browser_snapshot(url_contains: str = "") -> dict:
    """Interactive element list of the live tab (no approval)."""
    _ensure_session(url_contains)
    return chrome_cdp.snapshot()


def browser_navigate(url: str, url_contains: str = "") -> dict:
    if not url.startswith(("https://", "http://")):
        raise ValueError("url must start with http(s)://")
    _approved("browser_navigate", f"Navigate tab to:\n{url}")
    _ensure_session(url_contains)
    chrome_cdp.navigate(url)
    return {"page_url": url, "result": "NAVIGATING"}


def browser_click(text: str, url_contains: str = "") -> dict:
    if not text:
        raise ValueError("text must be non-empty")
    _approved("browser_click", f"Click element containing text:\n\"{text}\"")
    _ensure_session(url_contains)
    r = chrome_cdp.click(text=text)
    return {"page_url": r.get("url", ""), "result": r.get("clicked", "")}


def browser_fill(label: str, text: str, url_contains: str = "") -> dict:
    if not label or not text:
        raise ValueError("label and text must be non-empty")
    preview = text if len(text) <= 200 else text[:200] + "..."
    _approved("browser_fill",
              f"Fill field matching \"{label}\" with:\n{preview}")
    _ensure_session(url_contains)
    r = chrome_cdp.fill(text=text, label=label)
    return {"page_url": chrome_cdp.readback()["page_url"],
            "result": r.get("value", "")}


def browser_eval(js: str, url_contains: str = "") -> dict:
    if not js or len(js) > 4000:
        raise ValueError("js must be 1-4000 chars")
    _approved("browser_eval", f"Run JavaScript in tab:\n{js[:500]}")
    _ensure_session(url_contains)
    return chrome_cdp.eval_js(js)


# --- cdp_* tools: same session, re-attached per call ----------------------
# The bridge serves one MCP call per process on this seat, so an in-process
# CDP session never survives to the next tool call. Each cdp_* read/action
# therefore re-attaches to the running browser (or launches one) first; the
# browser and its page state live outside the process.

def _attach() -> None:
    if chrome_cdp._session is None:
        try:
            chrome_cdp.connect()
        except chrome_cdp.CDPError:
            chrome_cdp.launch()


def cdp_targets(target_id: str = "") -> dict:
    _attach()
    return _impl.cdp_targets(target_id)


def cdp_readback() -> dict:
    _attach()
    return _impl.cdp_readback()


def cdp_snapshot() -> dict:
    _attach()
    return _impl.cdp_snapshot()


def cdp_navigate(url: str, timeout_s: int = 30) -> dict:
    _attach()
    return _impl.cdp_navigate(url, timeout_s)


def cdp_click(selector: str = "", text: str = "", ref: str = "") -> dict:
    _attach()
    return _impl.cdp_click(selector, text, ref)


def cdp_type(text: str, selector: str = "", label: str = "",
             clear_first: bool = True, ref: str = "") -> dict:
    _attach()
    return _impl.cdp_type(text, selector, label, clear_first, ref)


def cdp_evaluate(js: str) -> dict:
    _attach()
    return _impl.cdp_evaluate(js)


TOOL_MAP = reexport(_impl, "browser", overrides={
    "browser_snapshot": browser_snapshot,
    "browser_navigate": browser_navigate,
    "browser_click": browser_click,
    "browser_fill": browser_fill,
    "browser_eval": browser_eval,
    "cdp_targets": cdp_targets,
    "cdp_readback": cdp_readback,
    "cdp_snapshot": cdp_snapshot,
    "cdp_navigate": cdp_navigate,
    "cdp_click": cdp_click,
    "cdp_type": cdp_type,
    "cdp_evaluate": cdp_evaluate,
})
