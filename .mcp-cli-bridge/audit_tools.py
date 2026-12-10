#!/usr/bin/env python3
"""Collect every tool schema from every enabled server and report overlap."""
import json, os, re, subprocess, time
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
                             stderr=subprocess.DEVNULL, text=True, bufsize=1)
    except FileNotFoundError:
        out[name] = {"error": "missing binary"}
        continue
    tools = None
    try:
        p.stdin.write(json.dumps(INIT) + "\n"); p.stdin.flush()
        p.stdin.write(json.dumps(LIST) + "\n"); p.stdin.flush()
        deadline = time.time() + 40
        while time.time() < deadline and tools is None:
            line = p.stdout.readline()
            if not line: break
            try: m = json.loads(line)
            except Exception: continue
            if m.get("id") == 2:
                tools = [{"name": t["name"], "desc": (t.get("description") or "")[:160]}
                         for t in m.get("result", {}).get("tools", [])]
    finally:
        p.kill()
    out[name] = {"tools": tools or []}

json.dump(out, open(BRIDGE / "tools-audit.json", "w"), indent=1)
total = sum(len(v.get("tools") or []) for v in out.values())
print(f"servers: {len(out)}  total tool entries: {total}")
for n, v in out.items():
    print(f"  {n:16} {len(v.get('tools') or []):4}")
