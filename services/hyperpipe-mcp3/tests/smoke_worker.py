#!/usr/bin/env python3
"""Smoke-test the HyperPipe-MCP3 worker contract with the real OS-confined worker.

This is the sidecar's own proof that the NDJSON peer behaves exactly as
blueprint §3.1 specifies, independent of the TypeScript host:

  1. Worker -> Host  ``{"ready": true}`` handshake on startup
  2. Host -> Worker  ``{"code": "<async python body>"}``
  3. Worker -> Host  ``{"kind": "tool", "name": ..., "args": {...}}``
  4. Host -> Worker  ``{"result": ...}`` / ``{"paused": ...}`` / ``{"error": ...}``
  5. Worker -> Host  ``{"done": true, "result": ...}`` / ``{"done": true, "error": ...}``

It also asserts the confinement mode and — when bwrap is available — that the
worker really runs inside ``--unshare-net`` (only loopback is visible).

Usage: python3 tests/smoke_worker.py
"""

from __future__ import annotations

import json
import pathlib
import shutil
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
WORKER = ROOT / "hyperpipe_worker.py"
sys.path.insert(0, str(ROOT))

from hyperpipe_mcp3.sandbox_os import detect_confinement_mode  # noqa: E402

CLEAN_ENV = {
    "PATH": "/usr/local/bin:/usr/bin:/bin",
    "PYTHONNOUSERSITE": "1",
    "PYTHONDONTWRITEBYTECODE": "1",
}


def worker_argv(script: pathlib.Path | None = None) -> list[str]:
    """Build the worker argv the way sandbox_os._build_command does."""
    tail = [sys.executable, "-I", "-u", str(script or WORKER)]
    if detect_confinement_mode() == "os_bwrap_unshare_net":
        return [
            "bwrap", "--unshare-net",
            "--ro-bind", "/", "/",
            "--dev", "/dev",
            "--proc", "/proc",
            "--tmpfs", "/tmp",
            "--die-with-parent",
            *tail,
        ]
    return tail


class Worker:
    """One NDJSON worker process driven by this test as the host."""

    def __init__(self) -> None:
        self.proc = subprocess.Popen(
            worker_argv(),
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            env=CLEAN_ENV,
            cwd=str(ROOT),
        )

    def read(self) -> dict:
        assert self.proc.stdout is not None
        line = self.proc.stdout.readline()
        assert line, f"worker closed the channel: {self.stderr()}"
        return json.loads(line)

    def write(self, payload: dict) -> None:
        assert self.proc.stdin is not None
        self.proc.stdin.write((json.dumps(payload) + "\n").encode("utf-8"))
        self.proc.stdin.flush()

    def stderr(self) -> str:
        assert self.proc.stderr is not None
        return self.proc.stderr.read().decode("utf-8", errors="replace")

    def close(self) -> None:
        if self.proc.poll() is None:
            self.proc.kill()
        self.proc.wait()


def check_handshake_and_roundtrip() -> None:
    worker = Worker()
    try:
        assert worker.read() == {"ready": True}, "startup handshake must be exactly {'ready': true}"

        worker.write({"code": "first = await tools.echo(text='hi')\nreturn first.upper()\n"})
        call = worker.read()
        assert call == {"kind": "tool", "name": "echo", "args": {"text": "hi"}}, f"unexpected tool frame: {call!r}"

        worker.write({"result": "hi"})
        done = worker.read()
        assert done == {"done": True, "result": "HI"}, f"unexpected completion: {done!r}"
    finally:
        worker.close()


def check_paused_reply() -> None:
    worker = Worker()
    try:
        assert worker.read() == {"ready": True}
        worker.write({"code": "return await tools.edit(path='a.txt', text='x')\n"})
        call = worker.read()
        assert call["kind"] == "tool" and call["name"] == "edit", f"unexpected tool frame: {call!r}"

        paused = {"seq": 0, "tool": "edit", "arguments": {"path": "a.txt", "text": "x"}}
        worker.write({"paused": paused})
        done = worker.read()
        assert done.get("done") is True, f"expected a completion frame, got {done!r}"
        assert "__paused__" in done["error"], f"paused reply must surface as a __paused__ error, got {done!r}"
        echoed = json.loads(done["error"])["__paused__"]
        assert echoed == paused, f"paused payload did not survive the worker: {echoed!r}"
    finally:
        worker.close()


def check_confinement() -> None:
    mode = detect_confinement_mode()
    assert mode in {"os_bwrap_unshare_net", "subprocess_isolated"}, mode
    if mode != "os_bwrap_unshare_net":
        print(f"  confinement: {mode} (bwrap absent — net isolation unavailable on this host)")
        return
    if not shutil.which("bwrap"):
        raise AssertionError("detect_confinement_mode claimed bwrap but bwrap is not on PATH")

    probe = ROOT / ".net-probe.py"
    probe.write_text(
        "import sys\n"
        "text = open('/proc/net/dev').read()\n"
        "ifaces = [ln.split(':')[0].strip() for ln in text.splitlines()[2:] if ':' in ln]\n"
        "sys.stdout.write(','.join(sorted(ifaces)))\n",
        encoding="utf-8",
    )
    try:
        out = subprocess.run(
            worker_argv(probe), capture_output=True, text=True, env=CLEAN_ENV, timeout=30, check=False
        )
        ifaces = out.stdout.strip()
        assert out.returncode == 0, f"bwrap probe failed: {out.stderr}"
        assert ifaces == "lo", f"expected only loopback inside --unshare-net, saw {ifaces!r}"
    finally:
        probe.unlink(missing_ok=True)
    print("  confinement: os_bwrap_unshare_net (verified: only 'lo' visible inside the namespace)")


def main() -> int:
    checks = (
        ("ready handshake + tool round-trip", check_handshake_and_roundtrip),
        ("paused reply round-trip", check_paused_reply),
        ("confinement mode", check_confinement),
    )
    for label, check in checks:
        try:
            check()
        except AssertionError as exc:
            print(f"hyperpipe worker contract FAILED [{label}]: {exc}", file=sys.stderr)
            return 1
        print(f"  ok  {label}")
    print("hyperpipe-mcp3 worker contract OK (3/3)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
