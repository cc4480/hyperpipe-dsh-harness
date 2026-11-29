import json, subprocess, sys
environ = {"PATH": "/usr/local/bin:/usr/bin:/bin", "HOME": "%s/.homes/anything-cli" % __import__("os").environ["PWD"], "MOCK_TOKEN": "secret"}
env = dict(__import__("os").environ)
env["MOCK_TOKEN"] = "secret"
p = subprocess.Popen([sys.executable, ".mcp-cli-bridge/alterego-stdio.py"],
                     stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1, env=env)
msgs = [
  {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"p","version":"1"}}},
  {"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"shell_exec","arguments":{"command":"whoami"}}},
  {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"system_info","arguments":{}}},
]
for m in msgs:
    p.stdin.write(json.dumps(m) + "\n"); p.stdin.flush()
out = {}
while len(out) < 3:
    line = p.stdout.readline()
    if not line: break
    try: msg = json.loads(line)
    except Exception: continue
    if msg.get("id"): out[msg["id"]] = msg
p.kill()
for k in (2, 3):
    r = out.get(k, {}).get("result", {})
    txt = "".join(c.get("text", "") for c in r.get("content", []) if isinstance(c, dict))
    print(f"--- id{k} isError={r.get('isError')} ---")
    print(txt[:400])
