import ast, asyncio, json, sys

SAFE_BUILTINS = {
    "len": len, "range": range, "enumerate": enumerate, "zip": zip,
    "min": min, "max": max, "sum": sum, "sorted": sorted,
    "list": list, "dict": dict, "set": set, "tuple": tuple,
    "str": str, "int": int, "float": float, "bool": bool,
    "abs": abs, "round": round, "any": any, "all": all,
    "isinstance": isinstance,
}

async def rpc_call(kind, name, args):
    req = json.dumps({"kind": kind, "name": name, "args": args}) + "\n"
    sys.stdout.write(req)
    sys.stdout.flush()
    line = await asyncio.to_thread(sys.stdin.readline)
    if not line:
        raise RuntimeError("Host RPC channel closed")
    resp = json.loads(line)
    if resp.get("paused"):
        raise RuntimeError(json.dumps({"__paused__": resp["paused"]}))
    if "error" in resp:
        raise RuntimeError(resp["error"])
    return resp.get("result")

class ToolsRPC:
    def __getattr__(self, tool_name):
        async def _call(**kwargs):
            return await rpc_call("tool", tool_name, kwargs)
        return _call

async def main():
    # Signal ready to WarmWorkerPool
    sys.stdout.write('{"ready": true}\n')
    sys.stdout.flush()
    raw = await asyncio.to_thread(sys.stdin.readline)
    if not raw:
        return
    payload = json.loads(raw)
    code = payload["code"]
    indented = "\n".join("    " + ln for ln in code.splitlines())
    wrapped = f"async def __codemode_main__(tools, asyncio):\n{indented}\n"
    tree = ast.parse(wrapped)
    for node in ast.walk(tree):
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            raise PermissionError("In-process confinement: imports forbidden")
        if isinstance(node, ast.Attribute) and node.attr.startswith("__"):
            raise PermissionError(f"In-process confinement: dunder '{node.attr}' forbidden")
    ns = {"__builtins__": SAFE_BUILTINS}
    exec(compile(tree, "<codemode>", "exec"), ns, ns)
    result = await ns["__codemode_main__"](ToolsRPC(), asyncio)
    sys.stdout.write(json.dumps({"done": True, "result": result}) + "\n")
    sys.stdout.flush()

try:
    asyncio.run(main())
except Exception as exc:
    sys.stdout.write(json.dumps({"done": True, "error": str(exc)}) + "\n")
    sys.stdout.flush()
