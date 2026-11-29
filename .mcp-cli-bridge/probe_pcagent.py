import json, subprocess, sys
BASE = "/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3"
p = subprocess.Popen([sys.executable, BASE + "/.mcp-cli-bridge/pc-agent-stdio.py"],
                     stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                     stderr=subprocess.PIPE, text=True, bufsize=1)
msgs = [
  {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"probe","version":"1"}}},
  {"jsonrpc":"2.0","id":2,"method":"tools/list"},
  {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"system_info","arguments":{}}},
]
for m in msgs:
    p.stdin.write(json.dumps(m) + "\n"); p.stdin.flush()
names = None
out = {}
for _ in range(12):
    line = p.stdout.readline()
    if not line: break
    try: msg = json.loads(line)
    except Exception: continue
    out[msg.get("id")] = msg
    if msg.get("id") == 2:
        names = [t["name"] for t in msg["result"]["tools"]]
    if 2 in out and 3 in out: break
p.kill()
print("serverInfo:", out.get(1, {}).get("result", {}).get("serverInfo"))
print("tools:", len(names or []))
print("first:", (names or [])[:12])
r3 = out.get(3, {}).get("result", {})
print("system_info isError:", r3.get("isError"))
print("system_info:", "".join(c.get("text","") for c in r3.get("content",[]) if isinstance(c, dict))[:260])
err = p.stderr.read()[:400]
print("stderr:", err)
