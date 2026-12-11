#!/usr/bin/env python3
"""Stdio MCP shim that starts alterego's bridge mock and proxies JSON-RPC to it.

Lets dsh run alterego with a plain stdio entry and no manually started process.
"""
import json
import os
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MOCK = ROOT / "repos" / "alterego" / "bridge" / "mock_mcp_server.py"
TOKEN = os.environ.get("MOCK_TOKEN", "secret")


def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def wait_port(port, deadline=15.0):
    end = time.time() + deadline
    while time.time() < end:
        try:
            with socket.create_connection(("127.0.0.1", port), timeout=0.5):
                return True
        except OSError:
            time.sleep(0.15)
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
    port = free_port()
    env = dict(os.environ, MOCK_TOKEN=TOKEN)
    child = subprocess.Popen([sys.executable, str(MOCK), str(port)], env=env,
                             stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        if not wait_port(port):
            print("alterego shim: mock server did not start", file=sys.stderr)
            return 1
        url = f"http://127.0.0.1:{port}/mcp"
        session = None
        for line in sys.stdin:
            line = line.strip()
            if not line:
                continue
            headers = {"Content-Type": "application/json",
                       "Accept": "application/json, text/event-stream",
                       "Authorization": f"Bearer {TOKEN}"}
            if session:
                headers["Mcp-Session-Id"] = session
            req = urllib.request.Request(url, data=line.encode(), headers=headers, method="POST")
            try:
                with urllib.request.urlopen(req, timeout=120) as resp:
                    session = resp.headers.get("Mcp-Session-Id") or session
                    body = unwrap(resp.read())
            except urllib.error.HTTPError as exc:
                body = None
                if exc.code != 202:
                    print(f"alterego shim: HTTP {exc.code}", file=sys.stderr)
            except Exception as exc:
                body = None
                print(f"alterego shim: {exc}", file=sys.stderr)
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
