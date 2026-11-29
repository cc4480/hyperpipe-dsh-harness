import json, re, struct
p = "/opt/DeepAI Code/resources/app.asar"
f = open(p, "rb"); head = f.read(16)
hdr_size = struct.unpack("<I", head[12:16])[0]
hdr = json.loads(f.read(hdr_size)); base = 16 + hdr_size
def get(path):
    node = hdr
    for part in [x for x in path.split("/") if x]:
        node = node["files"][part]
    f.seek(base + int(node["offset"])); return f.read(node["size"])
data = get("/apps/server/dist/client/assets/SettingsPanels-BypFgkOz.js")
runs = re.findall(rb"[ -~]{5,60}", data)
cand = []
for r in runs:
    t = r.decode("utf-8", "replace").strip()
    if re.fullmatch(r"[A-Z][A-Za-z &/-]{2,30}", t) and t not in cand:
        cand.append(t)
print("settings nav candidates:")
print(" | ".join(cand[:60]))
print()
print("mcp__ mentions in client:", b"mcp__" in data)
