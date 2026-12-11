"""Linux read/observe tools.

Real data only: system/process/filesystem observations are native; screen,
window, and clipboard reads use Spectacle, KWin, and klipper. UI Automation
does not exist on Linux, so uia_* tools raise an actionable gap instead of
returning invented elements.
"""
import base64
import hashlib
import io
import os
import time
from pathlib import Path

from seams.providers.linux import (
    PROFILE_ROOT, active_window_raw, capture_png, check_path, clipboard_read,
    kwin_run, window_id, windows_raw)
from seams.providers.windows import read as _w

MAX_READ_BYTES = 1024 * 1024


def _scoped(fn, *args, **kwargs):
    """Call a shared helper with the profile override set for that call."""
    previous = os.environ.get("PC_BRIDGE_PROFILE_ROOT")
    os.environ["PC_BRIDGE_PROFILE_ROOT"] = PROFILE_ROOT
    try:
        return fn(*args, **kwargs)
    finally:
        if previous is None:
            os.environ.pop("PC_BRIDGE_PROFILE_ROOT", None)
        else:
            os.environ["PC_BRIDGE_PROFILE_ROOT"] = previous


def _paginate(items: list, offset, limit) -> dict:
    total = len(items)
    offset = max(0, int(offset or 0))
    page = items[offset:] if not limit else items[offset:offset + max(0, int(limit))]
    return {"total": total, "offset": offset, "items": page}


def _window_dicts() -> list:
    out = []
    for w in windows_raw():
        title = (w.get("title") or "").strip()
        if not title or title == "Desktop --- Xwayland Video Bridge":
            continue
        out.append({"hwnd": window_id(w["uuid"]), "uuid": w["uuid"],
                    "pid": int(w.get("pid") or 0), "title": title,
                    "class": w.get("cls") or "",
                    "minimized": bool(w.get("minimized"))})
    out.sort(key=lambda w: w["title"].lower())
    return out


def screenshot(region: dict | None = None, scale: float = 1.0) -> dict:
    """Capture the primary monitor as PNG (base64), optional crop/scale."""
    import tempfile
    from pathlib import Path

    if scale is not None:
        scale = float(scale)
        if not 0.1 <= scale <= 1.0:
            raise ValueError("scale must be 0.1-1.0")
    else:
        scale = 1.0

    with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as fh:
        path = Path(fh.name)
    try:
        capture_png(str(path))
        png = path.read_bytes()
        width, height = 0, 0
        try:
            from PIL import Image
            img = Image.open(io.BytesIO(png))
            width, height = img.size
            if region is not None:
                if not isinstance(region, dict):
                    raise ValueError("region must be {x, y, width, height}")
                x = max(0, int(region["x"]))
                y = max(0, int(region["y"]))
                w = int(region["width"])
                h = int(region["height"])
                if w <= 0 or h <= 0:
                    raise ValueError("region width/height must be positive")
                box = (x, y, min(x + w, width), min(y + h, height))
                img = img.crop(box)
                width, height = img.size
            if scale < 1.0:
                img = img.resize((max(1, int(width * scale)),
                                  max(1, int(height * scale))),
                                 Image.LANCZOS)
                width, height = img.size
            if region is not None or scale < 1.0:
                buf = io.BytesIO()
                img.save(buf, format="PNG")
                png = buf.getvalue()
        except ImportError:
            if region is not None or scale < 1.0:
                raise RuntimeError("region/scale require Pillow")
    finally:
        try:
            path.unlink()
        except OSError:
            pass
    return {"png_base64": base64.b64encode(png).decode("ascii"),
            "width": width, "height": height}


def list_windows(offset: int = 0, limit: int = 0) -> dict:
    items = _window_dicts()
    page = _paginate(items, offset, limit)
    return {"windows": page["items"], "total": page["total"],
            "offset": page["offset"]}


def system_info() -> dict:
    return _w.system_info()


def list_dir(path: str = "", offset: int = 0, limit: int = 0) -> dict:
    p = check_path(path or ".")
    if not p.is_dir():
        raise ValueError("not a directory")
    items = []
    for child in sorted(p.iterdir(), key=lambda c: c.name.lower()):
        try:
            items.append({"name": child.name, "dir": child.is_dir(),
                          "size": child.stat().st_size if child.is_file() else 0})
        except OSError:
            continue
    total = len(items)
    offset = max(0, int(offset or 0))
    page = items[offset:] if not limit else items[offset:offset + max(0, int(limit))]
    return {"path": str(p), "items": page, "total": total, "offset": offset}


def read_file(path: str) -> dict:
    p = check_path(path)
    if not p.is_file():
        raise ValueError("not a file")
    if p.stat().st_size > MAX_READ_BYTES:
        raise ValueError("file too large (>1MB)")
    data = p.read_bytes()
    try:
        text = data.decode("utf-8")
    except UnicodeDecodeError:
        raise ValueError("not a UTF-8 text file")
    return {"path": str(p), "content": text,
            "sha256": hashlib.sha256(data).hexdigest()}


def clipboard_get() -> dict:
    try:
        return {"text": clipboard_read()}
    except Exception as exc:  # noqa: BLE001 - clipboard may be unavailable
        return {"text": "", "note": "clipboard unavailable: %s" % exc}


def search_files(pattern: str, path: str, file_pattern: str = "*",
                 max_results: int = 200, context: int = 0,
                 case_insensitive: bool = False,
                 output_mode: str = "matches",
                 offset: int = 0) -> dict:
    return _scoped(_w.search_files, pattern, str(check_path(path)),
                   file_pattern, max_results, context, case_insensitive,
                   output_mode, offset)


def search_filenames(pattern: str, path: str, max_results: int = 200,
                     sort_by: str = "name", offset: int = 0) -> dict:
    return _scoped(_w.search_filenames, pattern, str(check_path(path)),
                   max_results, sort_by, offset)


def read_file_range(path: str, start_line: int, end_line: int = 0) -> dict:
    p = check_path(path)
    if not p.is_file():
        raise ValueError("not a file")
    if p.stat().st_size > MAX_READ_BYTES:
        raise ValueError("file too large (>1MB)")
    if start_line < 1:
        raise ValueError("start_line must be >= 1")
    if end_line and end_line < start_line:
        raise ValueError("end_line must be >= start_line")
    if not end_line:
        end_line = start_line + 50
    data = p.read_bytes()
    try:
        text = data.decode("utf-8")
    except UnicodeDecodeError:
        raise ValueError("not a UTF-8 text file")
    lines = text.splitlines()
    total = len(lines)
    chunk = lines[start_line - 1:end_line] if start_line <= total else []
    return {"path": str(p), "start_line": start_line, "end_line": end_line,
            "total_lines": total, "content": "\n".join(chunk),
            "sha256": hashlib.sha256(data).hexdigest()}


_UIA_GAP = ("UI Automation is a Windows API; the Linux provider has no "
            "element tree. Use browser_* CDP tools for web UI, or "
            "window/screenshot tools for native UI.")


def uia_find(window: str, name_rx: str = "", control_type: str = "",
             max_results: int = 50) -> dict:
    raise NotImplementedError(_UIA_GAP)


def desktop_state(include_screenshot: bool = True, scale: float = 0.5,
                  max_elements: int = 25) -> dict:
    """Windows + focused window + screenshot, best-effort per section."""
    errors = {}
    try:
        windows = list_windows().get("windows", [])
    except Exception as exc:  # noqa: BLE001 - per-section best effort
        windows = []
        errors["windows"] = "%s: %s" % (type(exc).__name__, exc)
    focused = None
    try:
        a = active_window_raw()
        if a:
            focused = {"hwnd": window_id(a["uuid"]), "uuid": a["uuid"],
                       "pid": int(a.get("pid") or 0),
                       "title": a.get("title") or "",
                       "class": a.get("cls") or ""}
    except Exception as exc:  # noqa: BLE001
        errors["focused"] = "%s: %s" % (type(exc).__name__, exc)
    errors["elements"] = _UIA_GAP
    shot = None
    if include_screenshot:
        try:
            shot = screenshot(scale=float(scale))
        except Exception as exc:  # noqa: BLE001
            errors["screenshot"] = "%s: %s" % (type(exc).__name__, exc)
    return {"windows": windows, "focused": focused, "elements": [],
            "screenshot": shot, "errors": errors}


def _wait_probe(kind, target):
    import re
    if kind == "window":
        wins = list_windows().get("windows", [])
        for w in wins:
            if re.search(target, w.get("title", "")):
                return True, {"window": w}
        return False, {"windows_seen": len(wins)}
    raise NotImplementedError(_UIA_GAP)


def wait_for(kind: str, target: str, window: str = "",
             control_type: str = "", timeout_s: float = 10.0,
             interval_s: float = 0.5) -> dict:
    import re
    if kind not in ("window", "element", "text"):
        raise ValueError("kind must be window | element | text")
    if not isinstance(target, str) or not target:
        raise ValueError("target must be a non-empty string")
    try:
        re.compile(target)
    except re.error as exc:
        raise ValueError("target is not a valid regex: %s" % exc)
    if kind != "window":
        raise NotImplementedError(_UIA_GAP)
    timeout_s = float(timeout_s)
    interval_s = float(interval_s)
    if not 0 < timeout_s <= 120:
        raise ValueError("timeout_s must be > 0 and <= 120")
    if not 0.1 <= interval_s <= 10:
        raise ValueError("interval_s must be 0.1-10")
    started = time.monotonic()
    attempts = 0
    while True:
        attempts += 1
        try:
            found, detail = _wait_probe(kind, target)
        except Exception as exc:  # noqa: BLE001 - transient probe failure
            found, detail = False, {"error": "%s: %s"
                                    % (type(exc).__name__, exc)}
        if found:
            return {"found": True, "kind": kind, "target": target,
                    "waited_s": round(time.monotonic() - started, 3),
                    "attempts": attempts, "detail": detail}
        if time.monotonic() - started >= timeout_s:
            return {"found": False, "kind": kind, "target": target,
                    "waited_s": round(time.monotonic() - started, 3),
                    "attempts": attempts, "detail": detail}
        time.sleep(interval_s)


TOOL_MAP = {
    "screenshot": screenshot,
    "list_windows": list_windows,
    "system_info": system_info,
    "list_dir": list_dir,
    "read_file": read_file,
    "clipboard_get": clipboard_get,
    "search_files": search_files,
    "search_filenames": search_filenames,
    "read_file_range": read_file_range,
    "uia_find": uia_find,
    "desktop_state": desktop_state,
    "wait_for": wait_for,
}
