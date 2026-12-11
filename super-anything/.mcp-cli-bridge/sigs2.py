import sys
sys.path.insert(0, "repos/alterego/pc-agent")
from seams import definitions
for g in ("support", "misc", "files", "recon", "tasks", "macros"):
    print("==", g)
    for d in definitions.for_group(g):
        a = ", ".join(f"{k}{'*' if v['required'] else ''}" for k, v in d.args.items())
        print(f"  {d.name}({a}) -> {d.result_keys}")
