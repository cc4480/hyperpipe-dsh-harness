#!/usr/bin/env python3
"""Stdio MCP shim for the REAL AlterEgo PC bridge (Carlos's Windows PC).

Proxies stdio JSON-RPC to the PC bridge's Streamable-HTTP /mcp endpoint over
the tailnet, presenting the paired bearer token read from a local token file.
This replaces the local Linux-provider stand-in (pc-agent-stdio.py) as the
app's `alterego` upstream: desktop tools are served by the PC bridge itself.

Configuration (environment):
  PC_BRIDGE_URL         default http://100.104.33.79:8765
  PC_BRIDGE_TOKEN_FILE  default ~/.config/pc-bridge/token

If the PC bridge is unreachable at startup the shim exits non-zero with the
reason on stderr, so the gateway records an honest connection failure instead
of serving a stand-in desktop.
"""
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

BASE = (os.environ.get("PC_BRIDGE_URL") or "http://100.104.33.79:8765").rstrip("/")
TOKEN_FILE = Path(os.environ.get("PC_BRIDGE_TOKEN_FILE")
                  or (Path.home() / ".config" / "pc-bridge" / "token"))


def load_token():
    try:
        return TOKEN_FILE.read_text(encoding="utf-8").strip()
    except OSError as exc:
        print("pc-bridge remote shim: cannot read token file %s: %s"
              % (TOKEN_FILE, exc), file=sys.stderr)
        raise SystemExit(1)


def wait_health(token, deadline=6.0):
    url = BASE + "/health"
    end = time.time() + deadline
    last = "no attempt"
    while time.time() < end:
        try:
            req = urllib.request.Request(
                url, headers={"Authorization": "Bearer " + token})
            with urllib.request.urlopen(req, timeout=3.0) as resp:
                if resp.status == 200:
                    return True
                last = "HTTP %d" % resp.status
        except Exception as exc:  # connection refused / timeout / HTTP error
            last = str(exc)
        time.sleep(0.5)
    print("pc-bridge remote shim: PC bridge unreachable at %s (%s)"
          % (BASE, last), file=sys.stderr)
    return False


def unwrap(raw):
    text = raw.decode("utf-8", "replace").strip()
    if not text:
        return None
    if text.startswith("{"):
        return text
    for line in text.splitlines():
        line = line.strip()
        if line.startswith("data:"):
            return line[5:].strip()
    return None


def main():
    token = load_token()
    if not wait_health(token):
        return 1
    url = BASE + "/mcp"
    session = None
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        headers = {"Content-Type": "application/json",
                   "Accept": "application/json, text/event-stream",
                   "Authorization": "Bearer " + token}
        if session:
            headers["Mcp-Session-Id"] = session
        req = urllib.request.Request(url, data=line.encode(),
                                     headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=300) as resp:
                session = resp.headers.get("Mcp-Session-Id") or session
                body = unwrap(resp.read())
        except urllib.error.HTTPError as exc:
            body = None
            if exc.code != 202:
                print("pc-bridge remote shim: HTTP %d" % exc.code,
                      file=sys.stderr)
        except Exception as exc:
            body = None
            print("pc-bridge remote shim: %s" % exc, file=sys.stderr)
        if body:
            sys.stdout.write(body + "\n")
            sys.stdout.flush()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
