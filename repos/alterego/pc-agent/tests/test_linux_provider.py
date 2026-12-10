"""Linux provider contract tests.

Static checks run anywhere; display-dependent checks skip when no desktop
session is present. The point is the honesty contract: every definition is
mapped to a callable, and known gaps raise instead of returning fake data.
"""
import base64
import os

import pytest

from seams import definitions


GROUPS = ("read", "write", "files", "pc", "browser", "recon", "support",
          "tasks", "misc", "macros")


def _has_screenshot_backend():
    """True when the session and installed binaries can actually capture.

    DISPLAY/WAYLAND_DISPLAY being set is not enough: the capture path
    needs spectacle on Wayland or ImageMagick `import` on X11.
    """
    from seams.providers.linux import which
    if os.environ.get("WAYLAND_DISPLAY") and which("spectacle"):
        return True
    return bool(os.environ.get("DISPLAY") and which("import"))


def _has_kwin():
    """True when KWin scripting is reachable over DBus (not just qdbus present)."""
    if not os.environ.get("WAYLAND_DISPLAY"):
        return False
    try:
        from seams.providers.linux import _qdbus
        _qdbus("org.kde.KWin", "/Scripting")
        return True
    except Exception:
        return False


def _load(group):
    import importlib
    return importlib.import_module("seams.providers.linux.%s" % group)


def test_every_definition_is_mapped():
    for group in GROUPS:
        mod = _load(group)
        mapped = getattr(mod, "TOOL_MAP", {})
        for d in definitions.for_group(group):
            assert d.name in mapped, "%s.%s is unmapped" % (group, d.name)


def test_mapped_entries_are_callable():
    for group in GROUPS:
        mod = _load(group)
        for name, fn in getattr(mod, "TOOL_MAP", {}).items():
            assert callable(fn), "%s.%s is not callable" % (group, name)


def test_known_gaps_raise():
    read = _load("read")
    with pytest.raises(NotImplementedError):
        read.uia_find(window="anything")
    with pytest.raises(NotImplementedError):
        read.wait_for(kind="element", target="x")


def test_system_info_is_real():
    read = _load("read")
    info = read.system_info()
    assert info["system"] == "Linux"
    assert info["user"]


def test_hot_reload_status_and_reload():
    support = _load("support")
    status = support.hot_reload("status")
    assert status["enabled"] is True
    assert status["watching"] is True
    result = support._reload_once(["manual"])
    assert result["failed"] == {}, result["failed"]
    assert result["reloaded"]
    # The counters and the enabled flag survive the module reload.
    after = support.hot_reload("status")
    assert after["enabled"] is True
    assert _load("read").system_info()["system"] == "Linux"


@pytest.mark.skipif(not _has_screenshot_backend(),
                    reason="no screen capture backend (spectacle/import)")
def test_screenshot_is_png():
    read = _load("read")
    shot = read.screenshot(scale=0.25)
    raw = base64.b64decode(shot["png_base64"])
    assert raw.startswith(b"\x89PNG\r\n\x1a\n")
    assert shot["width"] > 0 and shot["height"] > 0


@pytest.mark.skipif(not _has_kwin(),
                    reason="needs a reachable KWin Wayland session")
def test_list_windows_are_typed():
    read = _load("read")
    result = read.list_windows(limit=5)
    for w in result["windows"]:
        assert isinstance(w["hwnd"], int)
        assert isinstance(w["title"], str)
        assert isinstance(w["pid"], int)
