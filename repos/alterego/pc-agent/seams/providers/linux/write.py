"""Linux write-side tools: windows, keyboard/mouse, shell, processes,
clipboard.

Window control goes through KWin; input injection goes through ydotool and
needs uinput access (the one-time setup is spelled out in the error when it
is missing). Every mutating call passes the same approval gate as Windows.
"""
import os
import subprocess
import time

import psutil

from approval import request_approval
from seams.providers.linux import (
    active_window_raw, check_path, clipboard_read, clipboard_write, keycodes,
    run, which, window_action, window_id, ydo)


def _approved(tool: str, summary: str) -> None:
    from tool_profiles import approval_tier
    if not request_approval(f"[{tool}]\n{summary}", tier=approval_tier(tool),
                            tool_name=tool):
        raise PermissionError("denied by local approval (or timed out)")


def _focused() -> tuple[int, str]:
    try:
        a = active_window_raw()
    except Exception:  # noqa: BLE001 - best effort
        return 0, ""
    if not a:
        return 0, ""
    return window_id(a["uuid"]), a.get("title") or ""


def _require_int(hwnd) -> int:
    try:
        value = int(hwnd)
    except (TypeError, ValueError):
        raise ValueError("hwnd must be an integer window handle")
    if value <= 0:
        raise ValueError("hwnd must be positive")
    return value


def _resolve_cwd(cwd: str | None) -> str | None:
    if cwd is None:
        return None
    p = check_path(cwd)
    if not p.is_dir():
        raise ValueError("cwd is not a directory: %s" % cwd)
    return str(p)


def focus_window(hwnd: int) -> dict:
    hwnd = _require_int(hwnd)
    _approved("focus_window", f"Bring window handle {hwnd} to the foreground.")
    window_action(hwnd, "focus")
    return {"hwnd": hwnd, "focused": True}


def close_window(hwnd: int) -> dict:
    hwnd = _require_int(hwnd)
    _approved("close_window",
              f"Close window handle {hwnd} (graceful, like clicking X).")
    window_action(hwnd, "close")
    return {"hwnd": hwnd, "close_requested": True}


def minimize_window(hwnd: int) -> dict:
    hwnd = _require_int(hwnd)
    _approved("minimize_window", f"Minimize window handle {hwnd}.")
    window_action(hwnd, "minimize")
    return {"hwnd": hwnd, "minimized": True, "was_visible": True}


def maximize_window(hwnd: int) -> dict:
    hwnd = _require_int(hwnd)
    _approved("maximize_window", f"Maximize window handle {hwnd}.")
    window_action(hwnd, "maximize")
    return {"hwnd": hwnd, "maximized": True, "was_visible": True}


def type_text(text: str) -> dict:
    if not isinstance(text, str) or not text or len(text) > 2000:
        raise ValueError("text must be a non-empty string up to 2000 chars")
    preview = text if len(text) <= 300 else text[:300] + "..."
    _approved("type_text",
              f"Type {len(text)} chars into the focused window:\n{preview}")
    hwnd, title = _focused()
    ydo("type", "--key-delay", "12", text)
    after, _ = _focused()
    return {"typed_chars": len(text), "window": title, "hwnd": hwnd,
            "focus_changed": after != hwnd}


def hotkey(keys: str) -> dict:
    codes = keycodes(keys)
    _approved("hotkey", f"Press key combo:\n{keys}")
    hwnd, title = _focused()
    args = []
    for code in codes[:-1]:
        args.append("%d:1" % code)
    args.append("%d:1" % codes[-1])
    args.append("%d:0" % codes[-1])
    for code in reversed(codes[:-1]):
        args.append("%d:0" % code)
    ydo("key", *args)
    after, _ = _focused()
    return {"hotkey": keys, "pressed": True, "window": title,
            "hwnd": hwnd, "focus_changed": after != hwnd}


def shell_exec(command: str, timeout_s: int = 60,
               cwd: str | None = None) -> dict:
    if not command or len(command) > 4000:
        raise ValueError("command must be 1-4000 chars")
    timeout_s = max(1, min(int(timeout_s), 300))
    run_cwd = _resolve_cwd(cwd)
    where = f" in {run_cwd}" if run_cwd else ""
    _approved("shell_exec",
              f"Run in bash (timeout {timeout_s}s){where}:\n{command}")
    try:
        proc = subprocess.run(
            command, shell=True, executable="/bin/bash", cwd=run_cwd,
            capture_output=True, text=True, timeout=timeout_s)
        returncode, stdout, stderr = (
            proc.returncode, proc.stdout, proc.stderr)
        timed_out = False
    except subprocess.TimeoutExpired as exc:
        returncode = None
        stdout = (exc.stdout or b"").decode("utf-8", "replace") \
            if isinstance(exc.stdout, bytes) else (exc.stdout or "")
        stderr = (exc.stderr or b"").decode("utf-8", "replace") \
            if isinstance(exc.stderr, bytes) else (exc.stderr or "")
        timed_out = True
    max_out = 64 * 1024
    out = {"command": command, "stdout": stdout[-max_out:],
           "stderr": stderr[-max_out:]}
    if timed_out:
        out["timed_out"] = True
    else:
        out["returncode"] = returncode
    return out


def mouse_move(x: int, y: int) -> dict:
    x, y = int(x), int(y)
    _approved("mouse_move", f"Move mouse to ({x}, {y}).")
    ydo("mousemove", "--absolute", str(x), str(y))
    return {"x": x, "y": y}


def mouse_click(x: int, y: int, button: str = "left") -> dict:
    if button not in ("left", "right", "middle"):
        raise ValueError("button must be left, right, or middle")
    x, y = int(x), int(y)
    _approved("mouse_click", f"{button} click at ({x}, {y}).")
    mask = {"left": "0xC0", "right": "0xC1", "middle": "0xC2"}[button]
    ydo("mousemove", "--absolute", str(x), str(y))
    ydo("click", mask)
    return {"x": x, "y": y, "button": button, "clicked": True}


def mouse_scroll(direction: str = "down", clicks: int = 3) -> dict:
    if direction not in ("up", "down"):
        raise ValueError("direction must be up or down")
    clicks = max(1, min(int(clicks), 20))
    raise NotImplementedError(
        "ydotool cannot synthesize wheel events (EV_REL REL_WHEEL). "
        "Scroll via keyboard (page down) or, on an X11 session, xdotool "
        "click 4/5. This is a stated Linux provider gap.")


def kill_process(pid: int) -> dict:
    pid = int(pid)
    if pid <= 0:
        raise ValueError("pid must be positive")
    if pid == os.getpid():
        raise ValueError("refusing to kill the bridge itself")
    _approved("kill_process",
              f"Terminate process PID {pid}. Unsaved work will be lost.")
    try:
        proc = psutil.Process(pid)
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except psutil.TimeoutExpired:
            proc.kill()
    except psutil.NoSuchProcess:
        raise ValueError(f"no such process: {pid}")
    except psutil.AccessDenied:
        raise PermissionError(f"not permitted to kill PID {pid}")
    return {"pid": pid, "terminated": True}


def clipboard_set(text: str) -> dict:
    if not isinstance(text, str):
        raise ValueError("text must be a string")
    if len(text) > 100000:
        raise ValueError("text too long (100k chars max)")
    preview = text if len(text) <= 300 else text[:300] + "..."
    _approved("clipboard_set",
              f"Set clipboard ({len(text)} chars):\n{preview}")
    clipboard_write(text)
    return {"clipboard_chars": len(text)}


def paste_text(text: str) -> dict:
    if not isinstance(text, str) or not text:
        raise ValueError("text must be a non-empty string")
    if len(text) > 100000:
        raise ValueError("text too long (100k chars max)")
    _approved("paste_text",
              f"Paste {len(text)} chars into the focused window.")
    try:
        old = clipboard_read()
    except Exception:  # noqa: BLE001 - restore is best effort
        old = None
    try:
        clipboard_write(text)
        time.sleep(0.2)
        hwnd, title = _focused()
        ydo("key", "29:1", "47:1", "47:0", "29:0")  # ctrl+v
        time.sleep(0.5)
    finally:
        if old is not None:
            try:
                clipboard_write(old)
            except Exception:  # noqa: BLE001
                pass
    return {"pasted_chars": len(text), "hwnd": hwnd, "window": title}


_UIA_GAP = ("UI Automation is a Windows API; the Linux provider has no "
            "element tree. Use browser_* CDP tools for web UI.")


def uia_click(window: str, name_rx: str, control_type: str = "",
              index: int | None = None, double: bool = False) -> dict:
    raise NotImplementedError(_UIA_GAP)


def uia_set_text(window: str, name_rx: str, text: str,
                 control_type: str = "", index: int | None = None) -> dict:
    raise NotImplementedError(_UIA_GAP)


# ---- portmanteau routers (shared dispatch through toolcall) -------------

def mouse(operation: str, args: dict | None = None) -> dict:
    import portmanteau
    return portmanteau.dispatch("mouse", operation, args)


def keyboard(operation: str, args: dict | None = None) -> dict:
    import portmanteau
    return portmanteau.dispatch("keyboard", operation, args)


def window(operation: str, args: dict | None = None) -> dict:
    import portmanteau
    return portmanteau.dispatch("window", operation, args)


def uia(operation: str, args: dict | None = None) -> dict:
    import portmanteau
    return portmanteau.dispatch("uia", operation, args)


def clipboard(operation: str, args: dict | None = None) -> dict:
    import portmanteau
    return portmanteau.dispatch("clipboard", operation, args)


def process(operation: str, args: dict | None = None) -> dict:
    import portmanteau
    return portmanteau.dispatch("process", operation, args)


TOOL_MAP = {
    "focus_window": focus_window,
    "close_window": close_window,
    "type_text": type_text,
    "shell_exec": shell_exec,
    "hotkey": hotkey,
    "mouse_move": mouse_move,
    "mouse_click": mouse_click,
    "mouse_scroll": mouse_scroll,
    "minimize_window": minimize_window,
    "maximize_window": maximize_window,
    "kill_process": kill_process,
    "clipboard_set": clipboard_set,
    "paste_text": paste_text,
    "uia_click": uia_click,
    "uia_set_text": uia_set_text,
    "mouse": mouse,
    "keyboard": keyboard,
    "window": window,
    "uia": uia,
    "clipboard": clipboard,
    "process": process,
}
