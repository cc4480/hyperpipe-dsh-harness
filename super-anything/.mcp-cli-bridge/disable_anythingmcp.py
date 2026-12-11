import json, pathlib
BASE = pathlib.Path("/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3")
for name in ("mcp-servers.json", "settings.merged.json"):
    p = BASE / name
    data = json.loads(p.read_text())
    servers = data["servers"] if "servers" in data else data
    if "anythingmcp" in servers:
        servers["anythingmcp"]["enabled"] = False
    p.write_text(json.dumps(data, indent=2) + "\n")
    print(name, "anythingmcp enabled:", servers["anythingmcp"]["enabled"])
