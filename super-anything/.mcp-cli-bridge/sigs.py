import json, sys
sys.path.insert(0, "repos/alterego/pc-agent")
from seams import definitions
for g in ("read", "write", "pc"):
    print("==", g)
    for d in definitions.for_group(g):
        a = ", ".join(f"{k}:{v['type']}{'*' if v['required'] else ''}" for k, v in d.args.items())
        print(f"  {d.name}({a}) -> {d.result_keys}")
