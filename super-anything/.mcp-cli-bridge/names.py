import json
from collections import defaultdict
rows = json.load(open(".mcp-cli-bridge/defs.json"))
g = defaultdict(list)
for r in rows: g[r["group"]].append(r["name"])
for k, v in g.items(): print(k, len(v), v)
