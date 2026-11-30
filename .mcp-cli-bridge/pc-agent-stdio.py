#!/usr/bin/env python3
"""Stdio MCP shim for alterego's real pc-agent with the Linux provider.

Allocates a free port, seeds a local bearer token into an isolated app dir,
starts pc-agent (PC_BRIDGE_PROVIDER=linux) and proxies stdio JSON-RPC to its
Streamable-HTTP /mcp endpoint. No Windows PC, no tunnel, no pairing dialog.
"""
import json
import os
import pwd
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AGENT_DIR = ROOT / "repos" / "alterego" / "pc-agent"
APP_DATA = ROOT / ".homes" / "pc-agent"
TOKEN = os.environ.get("PC_BRIDGE_LOCAL_TOKEN", "dsh-local-token")
PYTHON = os.environ.get("PC_AGENT_PYTHON") or str(ROOT / ".venv-pcagent" / "bin" / "python")


def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def seed_token():
    app = APP_DATA / "pc-mcp-bridge"
    app.mkdir(parents=True, exist_ok=True)
    path = app / "session_token"
    record = [{"token": TOKEN, "name": "dsh", "paired_at": None}]
    path.write_text(json.dumps(record), encoding="utf-8")
    try:
        os.chmod(path, 0o600)
    except OSError:
        pass


def wait_health(port, deadline=40.0):
    url = "http://127.0.0.1:%d/health" % port
    end = time.time() + deadline
    while time.time() < end:
        try:
            with urllib.request.urlopen(url, timeout=1.0) as resp:
                if resp.status == 200:
                    return True
        except Exception:
            time.sleep(0.25)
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
    seed_token()
    port = free_port()
    env = dict(os.environ)
    # The DSH service injects a portable $HOME; the desktop agent must see
    # the account's real home (same role as %USERPROFILE% on Windows).
    account_home = os.environ.get("PC_BRIDGE_PROFILE_ROOT") or \
        pwd.getpwuid(os.getuid()).pw_dir
    env.update({"PC_BRIDGE_PROVIDER": "linux", "PC_BRIDGE_PORT": str(port),
                "PC_BRIDGE_PROFILE_ROOT": account_home,
                "APPDATA": str(APP_DATA), "PC_BRIDGE_PERMISSION_MODE": "dontAsk",
                "PC_BRIDGE_FULL_ACCESS": "1", "PYTHONPATH": str(AGENT_DIR)})
    python = PYTHON if Path(PYTHON).exists() else sys.executable
    child = subprocess.Popen([python, "server.py"], cwd=str(AGENT_DIR),
                             env=env, stdout=subprocess.DEVNULL,
                             stderr=subprocess.DEVNULL)
    try:
        if not wait_health(port):
            print("pc-agent shim: server did not become healthy", file=sys.stderr)
            return 1
        url = "http://127.0.0.1:%d/mcp" % port
        session = None
        for line in sys.stdin:
            line = line.strip()
            if not line:
                continue
            headers = {"Content-Type": "application/json",
                       "Accept": "application/json, text/event-stream",
                       "Authorization": "Bearer " + TOKEN}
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
                    print("pc-agent shim: HTTP %d" % exc.code, file=sys.stderr)
            except Exception as exc:
                body = None
                print("pc-agent shim: %s" % exc, file=sys.stderr)
            if body:
                sys.stdout.write(body + "\n")
                sys.stdout.flush()
    finally:
        child.terminate()
        try:
            child.wait(timeout=5)
        except subprocess.TimeoutExpired:
            child.kill()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
