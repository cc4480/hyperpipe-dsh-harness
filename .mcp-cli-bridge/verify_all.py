#!/usr/bin/env python3
"""Boot/connect every enabled server exactly as dsh would and record its tools."""
import json, subprocess, time, urllib.request, urllib.error
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
cfg = json.load(open(BASE / "mcp-servers.json"))["servers"]
INIT = {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"verify","version":"1"}}}
LIST = {"jsonrpc":"2.0","id":2,"method":"tools/list"}
ENV = {"PATH": "/home/celos/.nvm/versions/node/v22.23.5/bin:/usr/local/bin:/usr/bin:/bin", "HOME": "/home/celos"}


def probe_stdio(entry):
    env = dict(ENV)
    for k, v in (entry.get("env") or {}).items():
        env[k] = v
    argv = [entry["command"]] + entry["args"]
    try:
        p = subprocess.Popen(argv, cwd=entry.get("cwd") or str(BASE), env=env,
                             stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                             stderr=subprocess.PIPE, text=True, bufsize=1)
    except FileNotFoundError:
        return "MISSING BINARY", "-"
    info = tools = None
    try:
        p.stdin.write(json.dumps(INIT) + "\n"); p.stdin.flush()
        p.stdin.write(json.dumps(LIST) + "\n"); p.stdin.flush()
        deadline = time.time() + 40
        while time.time() < deadline and (info is None or tools is None):
            line = p.stdout.readline()
            if not line: break
            try: m = json.loads(line)
            except Exception: continue
            if m.get("id") == 1: info = m.get("result", {}).get("serverInfo", {}).get("name", "?")
            if m.get("id") == 2: tools = len(m.get("result", {}).get("tools", []))
    finally:
        p.kill()
    if info is None:
        err = (p.stderr.read() or "")[:110].replace("\n", " ")
        return "NO HANDSHAKE", err or "-"
    return info, tools


def unwrap(raw):
    text = raw.decode("utf-8", "replace").strip()
    if text.startswith("{"):
        return json.loads(text)
    for line in text.splitlines():
        line = line.strip()
        if line.startswith("data:"):
            return json.loads(line[5:].strip())
    return {}


def probe_http(entry):
    url = entry["url"]
    headers = {"Content-Type": "application/json",
               "Accept": "application/json, text/event-stream"}
    headers.update(entry.get("headers") or {})
    session = None
    info = tools = None
    for msg in (INIT, LIST):
        hdrs = dict(headers)
        if session: hdrs["Mcp-Session-Id"] = session
        req = urllib.request.Request(url, data=json.dumps(msg).encode(), headers=hdrs, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                session = resp.headers.get("Mcp-Session-Id") or session
                body = unwrap(resp.read())
        except urllib.error.HTTPError as exc:
            return f"HTTP {exc.code}", (exc.read()[:90].decode("utf-8", "replace"))
        except Exception as exc:
            return "UNREACHABLE", str(exc)[:90]
        if msg is INIT: info = body.get("result", {}).get("serverInfo", {}).get("name", "?")
        else: tools = len(body.get("result", {}).get("tools", []))
    return info, tools


rows = []
for name, entry in cfg.items():
    if not entry.get("enabled"):
        rows.append((name, "disabled", "-")); continue
    transport = entry.get("transport")
    if transport == "stdio":
        info, tools = probe_stdio(entry)
    elif transport == "streamable-http":
        info, tools = probe_http(entry)
    else:
        info, tools = transport or "?", "-"
    rows.append((name, info, tools))
print(f"{'server':14} {'serverInfo':18} tools")
total = 0
for n, i, t in rows:
    print(f"{n:14} {str(i):18} {t}")
    if isinstance(t, int): total += t
print(f"\nactive servers: {sum(1 for r in rows if r[1] not in ('disabled',))}  total tools: {total}")
