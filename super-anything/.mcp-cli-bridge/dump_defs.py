import json, sys
sys.path.insert(0, "repos/alterego/pc-agent")
from seams import definitions
rows = []
for g in ("read","write","files","pc","browser","recon","support","tasks","misc","macros"):
    try: ds = definitions.for_group(g)
    except Exception as exc:
        print("group", g, "ERR", exc); continue
    for d in ds:
        rows.append({"group": g, "name": d.name, "args": list(d.args), "tier": d.approval_tier, "notes": d.platform_notes[:110]})
json.dump(rows, open(".mcp-cli-bridge/defs.json", "w"), indent=1)
print("total", len(rows))
from collections import Counter
print(Counter(r["group"] for r in rows))
for r in rows[:12]: print(r["group"], r["name"], r["args"])
