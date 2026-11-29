#!/usr/bin/env python3
"""Collect every tool schema from every enabled server and report overlap."""
import json, subprocess, time
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
cfg = json.load(open(BASE / "mcp-servers.json"))["servers"]
INIT = {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"audit","version":"1"}}}
LIST = {"jsonrpc":"2.0","id":2,"method":"tools/list"}
ENV = {"PATH": "/home/celos/.nvm/versions/node/v22.23.5/bin:/usr/local/bin:/usr/bin:/bin", "HOME": "/home/celos"}

out = {}
for name, entry in cfg.items():
    if not entry.get("enabled") or entry.get("transport") != "stdio":
        continue
    env = dict(ENV)
    for k, v in (entry.get("env") or {}).items():
        env[k] = v
    argv = [entry["command"]] + entry["args"]
    try:
        p = subprocess.Popen(argv, cwd=entry.get("cwd") or str(BASE), env=env,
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

json.dump(out, open(BASE / "tools-audit.json", "w"), indent=1)
total = sum(len(v.get("tools") or []) for v in out.values())
print(f"servers: {len(out)}  total tool entries: {total}")
for n, v in out.items():
    print(f"  {n:16} {len(v.get('tools') or []):4}")
