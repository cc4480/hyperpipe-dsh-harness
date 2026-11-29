import json
from seams import registry
def call(n, **kw):
    try:
        r = registry.resolve(n)(**kw)
        if isinstance(r, dict):
            r = {k: (v[:80] if isinstance(v, str) else v) for k, v in r.items() if k != "png_base64"}
            if "png_base64" in (registry_marker := {}): pass
        print(n, "OK", json.dumps(r)[:300])
    except Exception as exc:
        print(n, "ERR", str(exc)[:160])
call("system_info")
call("list_processes", limit=3)
call("list_windows", limit=3)
call("clipboard_get")
call("shell_exec", command="whoami; uname -r")
call("notify", title="DSH", message="linux provider live", timeout_s=3)
call("active_window")
call("screenshot")
