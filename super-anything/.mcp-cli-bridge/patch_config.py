import json, pathlib
BASE = pathlib.Path("/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3")
entry = {
    "transport": "stdio",
    "command": "python3",
    "args": [str(BASE / ".mcp-cli-bridge" / "pc-agent-stdio.py")],
    "cwd": str(BASE),
    "env": {},
    "enabled": True,
    "startupTimeoutMs": 60000,
    "toolLoading": "on-demand",
}
for name in ("mcp-servers.json", "settings.merged.json"):
    p = BASE / name
    data = json.loads(p.read_text())
    servers = data["servers"] if "servers" in data else data
    servers["alterego"] = entry
    p.write_text(json.dumps(data, indent=2) + "\n")
    print("updated", name)
