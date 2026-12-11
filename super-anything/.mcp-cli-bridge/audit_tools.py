#!/usr/bin/env python3
"""Collect every tool schema from every enabled server and report overlap."""
import json, os, queue, re, signal, subprocess, threading, time
from pathlib import Path

BRIDGE = Path(__file__).resolve().parent
MANIFEST = BRIDGE / "manifest.json"
CODEMODE = BRIDGE / "codemode"

# The manifest is the single source of truth (mcp-servers.json is long gone).
DEFAULTS = {
    "CODEMODE_ROOT": str(CODEMODE),
    "CODEMODE_REPOS": str(CODEMODE.parent.parent / "repos"),
    "NODE_BIN": os.environ.get("NODE_BIN", "node"),
}
_VAR = re.compile(r"\$\{([A-Za-z_][A-Za-z0-9_]*)(?::-([^}]*))?\}")


def expand(value):
    """Resolve ${VAR} / ${VAR:-fallback} the same way the gateway does."""
    def sub(match):
        name, fallback = match.group(1), match.group(2)
        out = os.environ.get(name, DEFAULTS.get(name, fallback))
        if out is None:
            raise SystemExit("unset ${%s}" % name)
        return out
    return _VAR.sub(sub, str(value))


cfg = json.load(open(MANIFEST))["upstreams"]
INIT = {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"audit","version":"1"}}}
LIST = {"jsonrpc":"2.0","id":2,"method":"tools/list"}
ENV = {"PATH": os.environ.get("PATH", "/usr/local/bin:/usr/bin:/bin"),
       "HOME": str(Path.home())}

out = {}
for name, entry in cfg.items():
    if entry.get("enabled") is False or entry.get("transport") != "stdio":
        continue
    env = dict(ENV)
    for k, v in (entry.get("env") or {}).items():
        env[k] = expand(v)
    argv = [expand(entry["command"])] + [expand(a) for a in entry["args"]]
    cwd = expand(entry["cwd"]) if entry.get("cwd") else str(BRIDGE)
    try:
        p = subprocess.Popen(argv, cwd=cwd, env=env,
                             stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                             stderr=subprocess.PIPE, text=True, bufsize=1,
                             start_new_session=True)
    except FileNotFoundError:
        out[name] = {"error": "missing binary"}
        continue
    # AUDIT N9: bound the probe. The old loop called the blocking readline()
    # past its 40 s deadline (a silent server hung forever) and kill() without
    # wait()/tree-kill. Pump stdout/stderr on daemon threads and wait on a
    # queue with the remaining time so the deadline is always enforced; then
    # kill the whole process group and reap it.
    tools = None
    err_tail = []
    lines_q = queue.Queue()

    def pump_stdout(p=p, lines_q=lines_q):
        try:
            for line in p.stdout:
                lines_q.put(line)
        except Exception:
            pass
        finally:
            lines_q.put(None)  # EOF sentinel

    def pump_stderr(p=p, err_tail=err_tail):
        try:
            for line in p.stderr:
                if len(err_tail) < 40:
                    err_tail.append(line.rstrip("\n"))
        except Exception:
            pass

    threading.Thread(target=pump_stdout, daemon=True).start()
    threading.Thread(target=pump_stderr, daemon=True).start()
    try:
        try:
            p.stdin.write(json.dumps(INIT) + "\n"); p.stdin.flush()
            p.stdin.write(json.dumps(LIST) + "\n"); p.stdin.flush()
        except (BrokenPipeError, OSError):
            pass  # server exited early; drain to EOF below
        deadline = time.time() + 40
        while tools is None:
            remaining = deadline - time.time()
            if remaining <= 0:
                break
            try:
                line = lines_q.get(timeout=remaining)
            except queue.Empty:
                break  # deadline reached with no reply
            if line is None:
                break  # EOF
            try:
                m = json.loads(line)
            except Exception:
                continue
            if m.get("id") == 2:
                tools = [{"name": t["name"], "desc": (t.get("description") or "")[:160]}
                         for t in m.get("result", {}).get("tools", [])]
    finally:
        try:
            os.killpg(os.getpgid(p.pid), signal.SIGKILL)
        except (ProcessLookupError, PermissionError, OSError):
            try:
                p.kill()
            except OSError:
                pass
        try:
            p.wait(timeout=5)
        except Exception:
            pass
        for stream in (p.stdin, p.stdout, p.stderr):
            try:
                stream.close()
            except Exception:
                pass
    result = {"tools": tools or []}
    if tools is None and err_tail:
        result["stderr"] = err_tail[-5:]
    out[name] = result

json.dump(out, open(BRIDGE / "tools-audit.json", "w"), indent=1)
total = sum(len(v.get("tools") or []) for v in out.values())
print(f"servers: {len(out)}  total tool entries: {total}")
for n, v in out.items():
    print(f"  {n:16} {len(v.get('tools') or []):4}")
