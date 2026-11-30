"""Linux support group: shell, background jobs, batch, supervisor controls,
and provider hot reload.

Background jobs and batch are shared (pure subprocess + toolcall). The
Windows supervisor and PowerShell helpers do not exist here and say so.

Hot reload watches the provider source trees in this process and reloads
changed modules into the running registry, so an edit applies to the next
tool call without restarting the bridge. `hot_reload trigger` reloads on
demand; status reports what the watcher last applied. Changes to
seams/registry.py or the top-level modules still need a shim restart.
"""
import importlib
import os
import sys
import threading
import time
from pathlib import Path

from seams.providers.linux import reexport, run, which
from seams.providers.windows import support as _impl

_WINDOWS_ORDER = ("read", "search", "files", "write", "tasks", "macros",
                  "recon", "misc", "browser", "support")
_LINUX_GROUPS = ("read", "write", "files", "pc", "browser", "recon",
                 "support", "tasks", "misc", "macros")
_WATCH_ROOTS = (Path(__file__).resolve().parent,
                Path(__file__).resolve().parent.parent / "windows")
_POLL_S = 0.5
_DEBOUNCE_S = 0.8
_THREAD_NAME = "dsh-hot-reload"

_STATE = {"enabled": os.environ.get("PC_BRIDGE_HOT_RELOAD", "1") != "0",
          "last_change": None, "last_files": [], "error": None,
          "reloads": 0}


def _snapshot() -> dict:
    out = {}
    for root in _WATCH_ROOTS:
        if not root.is_dir():
            continue
        for path in root.rglob("*.py"):
            if "__pycache__" in path.parts:
                continue
            try:
                out[str(path)] = path.stat().st_mtime_ns
            except OSError:
                pass
    return out


def _reload_lock():
    """A lock that survives module reloads (registry is never reloaded)."""
    registry = sys.modules.get("seams.registry")
    if registry is None:
        return threading.Lock()
    lock = getattr(registry, "_reload_lock", None)
    if lock is None:
        lock = threading.Lock()
        registry._reload_lock = lock
    return lock


def _reload_once(changed: list) -> dict:
    state = _STATE  # survives the reload of this module below
    registry = sys.modules.get("seams.registry") or \
        importlib.import_module("seams.registry")
    failed = {}
    reloaded = []
    with _reload_lock():
        windows_touched = any("/providers/windows/" in c for c in changed)
        if windows_touched:
            for name in _WINDOWS_ORDER:
                mod_name = "seams.providers.windows." + name
                mod = sys.modules.get(mod_name)
                if mod is None:
                    continue
                try:
                    importlib.reload(mod)
                    reloaded.append(mod_name)
                except Exception as exc:  # noqa: BLE001 - report, keep going
                    failed[mod_name] = "%s: %s" % (type(exc).__name__, exc)
        package = sys.modules.get("seams.providers.linux")
        if package is not None:
            try:
                importlib.reload(package)
                reloaded.append("seams.providers.linux")
            except Exception as exc:  # noqa: BLE001
                failed["seams.providers.linux"] = (
                    "%s: %s" % (type(exc).__name__, exc))
        for group in _LINUX_GROUPS:
            mod_name = "seams.providers.linux." + group
            mod = sys.modules.get(mod_name)
            if mod is None:
                continue
            try:
                importlib.reload(mod)
                reloaded.append(mod_name)
            except Exception as exc:  # noqa: BLE001
                failed[mod_name] = "%s: %s" % (type(exc).__name__, exc)
        # Reloading this module recreated _STATE; keep the counters and
        # the enabled flag continuous across the reload.
        support_mod = sys.modules.get("seams.providers.linux.support")
        if support_mod is not None:
            support_mod._STATE = state
        registry._ACTIVE = None
        registry._PROVIDERS.clear()
        try:
            registry.resolve("system_info")
        except Exception as exc:  # noqa: BLE001
            failed["registry"] = "%s: %s" % (type(exc).__name__, exc)
    return {"reloaded": reloaded, "failed": failed}


def _watch_loop():
    last = _snapshot()
    while _STATE["enabled"]:
        time.sleep(_POLL_S)
        try:
            current = _snapshot()
            if current == last:
                continue
            time.sleep(_DEBOUNCE_S)  # editors write several files in a row
            changed = [p for p in set(last) | set(current)
                       if last.get(p) != current.get(p)]
            last = _snapshot()
            result = _reload_once(changed)
            _STATE["last_change"] = time.strftime("%Y-%m-%dT%H:%M:%S")
            _STATE["last_files"] = [Path(p).name for p in changed][:10]
            _STATE["reloads"] += 1
            _STATE["error"] = ("; ".join(result["failed"].values())[:300]
                               or None)
        except Exception as exc:  # noqa: BLE001 - never kill the watcher
            _STATE["error"] = "%s: %s" % (type(exc).__name__, exc)


def _start_watcher() -> bool:
    for thread in threading.enumerate():
        if thread.name == _THREAD_NAME and thread.is_alive():
            _STATE["enabled"] = True
            return True
    _STATE["enabled"] = True
    thread = threading.Thread(target=_watch_loop, name=_THREAD_NAME,
                              daemon=True)
    thread.start()
    return True


def _stop_watcher() -> None:
    _STATE["enabled"] = False


def hot_reload(action: str) -> dict:
    """Provider hot reload: status | enable | disable | trigger."""
    if action not in ("status", "enable", "disable", "trigger"):
        raise ValueError("action must be status | enable | disable | trigger")
    if action != "status":
        _impl._approved("hot_reload", f"Hot reload: {action}")
    watching = any(t.name == _THREAD_NAME and t.is_alive()
                   for t in threading.enumerate())
    if action == "status":
        return {"action": "status", "enabled": _STATE["enabled"],
                "watching": watching, "last_change": _STATE["last_change"],
                "reloading": False, "error": _STATE["error"], "fix": None,
                "reloads": _STATE["reloads"],
                "last_files": _STATE["last_files"]}
    if action == "enable":
        _start_watcher()
        return {"action": "enable", "enabled": True, "watching": True,
                "last_change": _STATE["last_change"], "reloading": False,
                "error": None, "fix": None}
    if action == "disable":
        _stop_watcher()
        return {"action": "disable", "enabled": False, "watching": False,
                "last_change": _STATE["last_change"], "reloading": False,
                "error": None, "fix": None}
    result = _reload_once(["manual"])
    _STATE["last_change"] = time.strftime("%Y-%m-%dT%H:%M:%S")
    _STATE["reloads"] += 1
    error = "; ".join(result["failed"].values())[:300] or None
    _STATE["error"] = error
    return {"action": "trigger", "enabled": _STATE["enabled"],
            "watching": watching, "last_change": _STATE["last_change"],
            "reloading": False, "error": error,
            "fix": ("fix the failing module and trigger again; a bad edit "
                    "does not take effect, the previous code stays loaded"
                    if error else None),
            "reloaded": result["reloaded"]}


# Kept for parity with the Windows provider; the Linux bridge has no
# separate supervisor process, so these are honest gaps.
_GAP = ("the bridge supervisor is a Windows service manager; on Linux the "
        "bridge is a plain process (systemctl --user status dsh-web)")


def shell_pwsh(script: str, timeout_s: int = 60,
               cwd: str | None = None) -> dict:
    if not isinstance(script, str) or not script.strip():
        raise ValueError("script must be a non-empty string")
    timeout_s = max(1, min(int(timeout_s), 300))
    exe = which("pwsh")
    if not exe:
        raise RuntimeError(
            "PowerShell is not installed on this machine; use shell_exec "
            "(bash) or the exec tool instead")
    _impl._approved("shell_pwsh",
                    f"Run PowerShell (timeout {timeout_s}s):\n{script[:500]}")
    rc, out, err = run([exe, "-NoProfile", "-NonInteractive", "-Command",
                        script], timeout=timeout_s, cwd=cwd)
    return {"script": script, "stdout": out[-_impl.MAX_OUTPUT:],
            "stderr": err[-_impl.MAX_OUTPUT:], "returncode": rc}


def server_reload() -> dict:
    raise NotImplementedError(_GAP)


def supervisor_status() -> dict:
    raise NotImplementedError(_GAP)


TOOL_MAP = reexport(_impl, "support", {
    "shell_pwsh": shell_pwsh,
    "hot_reload": hot_reload,
    "server_reload": server_reload,
    "supervisor_status": supervisor_status,
})


if _STATE["enabled"]:
    _start_watcher()
