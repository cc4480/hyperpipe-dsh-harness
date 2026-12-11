"""Linux provider: real user-space automation for X11 and Wayland desktops.

Design rules, matching the other providers:
- Real results only. A tool this provider cannot perform raises with an
  actionable message; it never returns fabricated data.
- Wayland has no X11-style window API, so window enumeration/control goes
  through KWin scripting over DBus (KDE). On non-KDE desktops those tools
  raise an honest gap instead of guessing.
- Keyboard/mouse injection needs uinput access (ydotool). When the socket
  is missing the provider explains exactly what to enable; it does not
  silently no-op.
- File tools are shared with the Windows provider because that module is
  pure pathlib + approval; the profile root is $HOME here.
"""
import json
import os
import pwd
import shutil
import subprocess
import time
import uuid
from pathlib import Path

# The DSH service injects a portable $HOME into its children. A desktop
# agent must act on the *account's* home (like %USERPROFILE%), not that
# sandbox, so resolve the passwd entry. PC_BRIDGE_PROFILE_ROOT still wins.
_ACCOUNT_HOME = str(Path(pwd.getpwuid(os.getuid()).pw_dir).resolve())
PROFILE_ROOT = str(
    Path(os.environ.get("PC_BRIDGE_PROFILE_ROOT") or _ACCOUNT_HOME).resolve())


def check_path(raw: str) -> Path:
    """Resolve a read path and enforce the account-home jail."""
    p = Path(raw).expanduser()
    if not p.is_absolute():
        p = Path(PROFILE_ROOT) / p
    p = p.resolve()
    root = Path(PROFILE_ROOT)
    if p != root and root not in p.parents:
        raise ValueError("denied: outside your user profile (%s)" % root)
    return p

# ydotool's default socket locations (client and daemon must agree).
YDOTOOL_SOCKETS = (
    os.environ.get("YDOTOOL_SOCKET"),
    "/run/user/%d/.ydotool_socket" % os.getuid(),
    "/tmp/.ydotool_socket",
)

_YDO_INSTALL_HINT = (
    "keyboard/mouse injection is unavailable: no ydotool socket. "
    "One-time setup (run yourself, then retry): "
    "sudo usermod -aG input $USER (log out/in), then "
    "systemctl --user enable --now ydotoold")


def run(cmd, timeout: float = 10.0, input_text: str | None = None,
        cwd: str | None = None):
    """Run a command without a shell; return (rc, stdout, stderr)."""
    try:
        proc = subprocess.run(
            cmd, input=input_text, capture_output=True, text=True,
            timeout=timeout, cwd=cwd)
        return proc.returncode, proc.stdout, proc.stderr
    except FileNotFoundError:
        return 127, "", "not found: %s" % cmd[0]
    except subprocess.TimeoutExpired:
        return 124, "", "timed out after %ss" % timeout


def which(name: str) -> str | None:
    return shutil.which(name)


def reexport(module, group: str, overrides: dict | None = None) -> dict:
    """TOOL_MAP for a group: Linux overrides win, else the shared module.

    A missing implementation maps to None so the registry raises its
    honest "not implemented by the 'linux' provider" error instead of
    inventing a result.
    """
    from seams import definitions
    overrides = overrides or {}
    out = {}
    for d in definitions.for_group(group):
        fn = overrides.get(d.name)
        if fn is None:
            fn = getattr(module, d.name, None)
        out[d.name] = fn
    return out

def require(name: str, hint: str = "") -> str:
    path = which(name)
    if not path:
        raise RuntimeError(
            "%s is not installed%s" % (name, (": " + hint) if hint else ""))
    return path


# --- KWin scripting bridge ------------------------------------------------
# KWin's JS API exposes workspace.windowList() and window control, but no
# return channel. print() lands in the user journal as "js: ...", so a
# unique marker line is the result channel: load a script, let it print
# once, read the line, unload.

_SCRIPT_DIR = Path("/tmp")


def _kwin_ready() -> bool:
    return bool(which("qdbus6") or which("qdbus"))


def _qdbus(*args) -> str:
    exe = which("qdbus6") or which("qdbus")
    rc, out, err = run([exe, *args], timeout=5)
    if rc != 0:
        raise RuntimeError("DBus call failed: %s" % (err.strip() or rc))
    return out


def kwin_run(code: str, timeout: float = 5.0):
    """Run KWin script `code` (which should call __dshemit(value)).

    Returns the emitted JSON value. Raises RuntimeError when KWin is not
    the compositor or the script does not report back.
    """
    if not _kwin_ready():
        raise RuntimeError(
            "window management needs KWin (KDE Wayland/X11); "
            "qdbus is not available")
    marker = "DSHKWN" + uuid.uuid4().hex
    path = _SCRIPT_DIR / ("dsh-kwin-%s.js" % uuid.uuid4().hex)
    src = (
        'function __dshemit(v) { print("%s " + JSON.stringify(v)); }\n'
        % marker
    ) + (
        "try {\n" + code + "\n} catch (__e) {\n"
        '  __dshemit({__dshError: String(__e) + " " + '
        "String((__e && __e.stack) || '')});\n}\n"
    )
    path.write_text(src, encoding="utf-8")
    try:
        _qdbus("org.kde.KWin", "/Scripting",
               "org.kde.kwin.Scripting.loadScript", str(path))
        _qdbus("org.kde.KWin", "/Scripting",
               "org.kde.kwin.Scripting.start")
        deadline = time.monotonic() + timeout
        since = "-10s"
        while time.monotonic() < deadline:
            rc, out, _ = run(
                ["journalctl", "--user", "--no-pager", "-o", "cat",
                 "--since", since], timeout=5)
            if rc == 0:
                for line in out.splitlines():
                    pos = line.find(marker)
                    if pos >= 0:
                        payload = line[pos + len(marker):].strip()
                        try:
                            value = json.loads(payload)
                        except json.JSONDecodeError:
                            continue
                        if isinstance(value, dict) and "__dshError" in value:
                            raise RuntimeError(
                                "KWin script failed: %s"
                                % value["__dshError"][:300])
                        return value
            time.sleep(0.1)
        raise RuntimeError("KWin did not answer within %.1fs" % timeout)
    finally:
        try:
            _qdbus("org.kde.KWin", "/Scripting",
                   "org.kde.kwin.Scripting.unloadScript", str(path))
        except Exception:  # noqa: BLE001 - best-effort cleanup
            pass
        try:
            path.unlink()
        except OSError:
            pass


# KWin window objects are addressed by their QUuid. The tool contract uses
# an int handle, so derive a stable 32-bit id from the uuid: the same window
# maps to the same handle across calls, and no server-side table is needed.
def window_id(internal_id: str) -> int:
    import hashlib
    return int(hashlib.sha256(str(internal_id).encode()).hexdigest()[:8], 16)


_WINDOWS_JS = (
    "var __ws = (workspace.windowList ? workspace.windowList()"
    " : workspace.clientList());\n"
    "var __out = [];\n"
    "for (var __i = 0; __i < __ws.length; __i++) {\n"
    "  var __w = __ws[__i];\n"
    "  if (!__w) continue;\n"
    "  __out.push({uuid: String(__w.internalId),"
    " pid: Number(__w.pid || 0),"
    " title: String(__w.caption || ''),"
    " cls: String(__w.resourceClass || ''),"
    " minimized: !!__w.minimized});\n"
    "}\n"
)


def windows_raw() -> list:
    """All KWin windows as plain dicts (uuid carries the identity)."""
    return kwin_run(_WINDOWS_JS + "__dshemit(__out);\n")


def active_window_raw():
    code = (
        "var __a = workspace.activeWindow;\n"
        "if (!__a) { __dshemit(null); } else {\n"
        "  __dshemit({uuid: String(__a.internalId),"
        " pid: Number(__a.pid || 0),"
        " title: String(__a.caption || ''),"
        " cls: String(__a.resourceClass || '')});\n"
        "}\n")
    return kwin_run(code)


_WINDOW_OPS = {
    "focus": "workspace.activeWindow = __w;",
    "close": "__w.closeWindow();",
    "minimize": "__w.minimized = true;",
    "maximize": "__w.setMaximize(true, true);",
}


def window_action(hwnd: int, action: str) -> dict:
    """Focus/close/minimize/maximize one window by its stable handle."""
    op = _WINDOW_OPS.get(action)
    if op is None:
        raise ValueError("unknown window action: %r" % (action,))
    target = None
    for w in windows_raw():
        if window_id(w["uuid"]) == int(hwnd):
            target = w
            break
    if target is None:
        raise ValueError("no window with hwnd %r (list_windows is stale?)"
                         % (hwnd,))
    code = (
        "var __u = %s;\n"
        "var __ws = (workspace.windowList ? workspace.windowList()"
        " : workspace.clientList());\n"
        "var __w = null;\n"
        "for (var __i = 0; __i < __ws.length; __i++) {\n"
        "  if (String(__ws[__i].internalId) === __u) { __w = __ws[__i];"
        " break; }\n"
        "}\n"
        "if (!__w) { __dshemit({ok: false, error: 'window disappeared'}); }"
        " else {\n"
        "  %s\n"
        "  __dshemit({ok: true, title: String(__w.caption || '')});\n"
        "}\n" % (json.dumps(target["uuid"]), op))
    res = kwin_run(code)
    if not res or not res.get("ok"):
        raise RuntimeError((res or {}).get("error", "window action failed"))
    return res


# --- Clipboard (KDE klipper) ---------------------------------------------

def clipboard_read() -> str:
    exe = which("wl-paste")
    if exe:
        rc, out, _ = run([exe, "--no-newline"], timeout=5)
        if rc == 0:
            return out
    rc, out, err = run(
        [which("qdbus6") or which("qdbus"), "org.kde.klipper",
         "/klipper", "getClipboardContents"], timeout=5)
    if rc != 0:
        raise RuntimeError("clipboard unavailable: %s" % err.strip())
    return out.rstrip("\n")


def clipboard_write(text: str) -> None:
    exe = which("wl-copy")
    if exe:
        rc, _, err = run([exe], timeout=5, input_text=text)
        if rc == 0:
            return
    rc, _, err = run(
        [which("qdbus6") or which("qdbus"), "org.kde.klipper",
         "/klipper", "setClipboardContents", text], timeout=5)
    if rc != 0:
        raise RuntimeError("clipboard unavailable: %s" % err.strip())


# --- Screenshot (Spectacle on Wayland; ImageMagick on X11) ---------------

def capture_png(path: str) -> None:
    """Write one full-screen PNG to `path`."""
    spectacle = which("spectacle")
    if spectacle and os.environ.get("WAYLAND_DISPLAY"):
        rc, _, err = run([spectacle, "-b", "-n", "-o", path], timeout=20)
        if rc == 0 and Path(path).is_file() and Path(path).stat().st_size > 0:
            return
        raise RuntimeError("spectacle failed: %s" % err.strip())
    if os.environ.get("DISPLAY") and which("import"):
        rc, _, err = run(
            ["import", "-window", "root", path], timeout=20)
        if rc == 0:
            return
        raise RuntimeError("screen capture failed: %s" % err.strip())
    raise RuntimeError(
        "no screen capture backend: need spectacle (Wayland) or "
        "ImageMagick import (X11)")


# --- Input injection (ydotool) -------------------------------------------

def ydotool_socket() -> str | None:
    for sock in YDOTOOL_SOCKETS:
        if sock and os.path.exists(sock):
            return sock
    return None


def ydo(*args, timeout: float = 15.0) -> None:
    sock = ydotool_socket()
    if not sock:
        raise RuntimeError(_YDO_INSTALL_HINT)
    exe = require("ydotool")
    env = dict(os.environ)
    env["YDOTOOL_SOCKET"] = sock
    try:
        proc = subprocess.run(
            [exe, *args], capture_output=True, text=True, timeout=timeout,
            env=env)
    except subprocess.TimeoutExpired:
        raise RuntimeError("ydotool timed out")
    rc, err = proc.returncode, proc.stderr
    if rc != 0:
        raise RuntimeError("ydotool failed: %s" % err.strip())


# Linux input-event codes for the keys people actually type as chords.
_KEYCODES = {
    "ctrl": 29, "control": 29, "alt": 56, "shift": 42, "super": 125,
    "meta": 125, "win": 125, "esc": 1, "escape": 1, "tab": 15,
    "enter": 28, "return": 28, "space": 57, "backspace": 14,
    "delete": 111, "del": 111, "insert": 110, "home": 102, "end": 107,
    "pageup": 104, "pagedown": 109, "up": 103, "down": 108, "left": 105,
    "right": 106, "printscreen": 99,
}
for _i in range(1, 13):
    _KEYCODES["f%d" % _i] = 58 + _i - 1
for _c in "abcdefghijklmnopqrstuvwxyz":
    _KEYCODES[_c] = 30 + "abcdefghijklmnopqrstuvwxyz".index(_c)
for _d in "1234567890":
    _KEYCODES[_d] = 2 + "1234567890".index(_d)


def keycodes(chord: str) -> list[int]:
    parts = [p.strip().lower() for p in chord.split("+") if p.strip()]
    if not parts:
        raise ValueError("empty hotkey")
    codes = []
    for p in parts:
        if p not in _KEYCODES:
            raise ValueError(
                "unknown key %r; supported: %s"
                % (p, ", ".join(sorted(_KEYCODES))))
        codes.append(_KEYCODES[p])
    return codes
