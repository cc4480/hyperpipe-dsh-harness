import json, pathlib
BASE = pathlib.Path("/home/celos/.deepai-code/scratch/2026-11-29-ok-i-want-to-clone-b050f7b3")
CODE = BASE / ".mcp-cli-bridge" / "codemode"
src = json.loads((BASE / "mcp-servers.json").read_text())["servers"]
upstreams = {k: v for k, v in src.items() if k not in ("codemode", "anythingmcp") and v.get("enabled")}
(CODE / "upstreams.json").write_text(json.dumps({"servers": upstreams}, indent=2) + "\n")
print("upstreams:", ", ".join(sorted(upstreams)))
entry = {
    "transport": "stdio",
    "command": "/home/celos/.nvm/versions/node/v22.23.5/bin/node",
    "args": ["server.js"],
    "cwd": str(CODE),
    "env": {"CODEMODE_CONFIG": str(CODE / "upstreams.json"), "CODEMODE_CATALOG": str(CODE / ".catalog.json")},
    "enabled": True,
    "startupTimeoutMs": 20000,
    "toolLoading": "eager",
}
for name in ("mcp-servers.json", "settings.merged.json"):
    p = BASE / name
    data = json.loads(p.read_text())
    servers = data["servers"] if "servers" in data else data
    for k in servers:
        if k != "codemode":
            servers[k]["enabled"] = False
    servers["codemode"] = entry
    p.write_text(json.dumps(data, indent=2) + "\n")
    on = [k for k, v in servers.items() if v.get("enabled")]
    print(name, "enabled:", on)
