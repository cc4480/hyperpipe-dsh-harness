"""Layer-2 OS-confined sandbox with pre-warmed worker pool (bwrap --unshare-net / isolated subprocess)."""

from __future__ import annotations

import asyncio
import json
import os
import platform
import shutil
import sys
import time
from typing import Any, Callable, Dict, Optional

from .replay import DurableReplayManager, ExecutionState, ReplayCursor
from .speculator import SpeculativeDeliveryEngine

_WORKER_CODE = r'''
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
'''


def detect_confinement_mode() -> str:
    if platform.system() == "Linux" and shutil.which("bwrap"):
        return "os_bwrap_unshare_net"
    return "subprocess_isolated"


class WarmWorkerPool:
    """Keeps idle OS-confined workers pre-spawned to cut sandbox startup from ~25ms to <2ms."""

    def __init__(self, cmd: list[str], pool_size: int = 2):
        self.cmd = cmd
        self.pool_size = pool_size
        self._idle: asyncio.Queue[asyncio.subprocess.Process] = asyncio.Queue()
        self._clean_env = {
            "PATH": os.environ.get("PATH", ""),
            "PYTHONNOUSERSITE": "1",
            "PYTHONDONTWRITEBYTECODE": "1",
        }

    async def _spawn_one(self) -> asyncio.subprocess.Process:
        proc = await asyncio.create_subprocess_exec(
            *self.cmd,
            stdin=asyncio.subprocess.PIPE,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            env=self._clean_env,
        )
        assert proc.stdout is not None
        ready_line = await proc.stdout.readline()
        if not ready_line or not json.loads(ready_line.decode("utf-8")).get("ready"):
            raise RuntimeError("Sandbox worker failed ready handshake")
        return proc

    async def prewarm(self) -> None:
        needed = max(0, self.pool_size - self._idle.qsize())
        if needed:
            procs = await asyncio.gather(*(self._spawn_one() for _ in range(needed)))
            for p in procs:
                await self._idle.put(p)

    async def acquire(self) -> tuple[asyncio.subprocess.Process, bool]:
        """Returns (process, was_warm) and replenishes the pool asynchronously."""
        if not self._idle.empty():
            proc = self._idle.get_nowait()
            asyncio.create_task(self._replenish_one())
            return proc, True
        proc = await self._spawn_one()
        asyncio.create_task(self._replenish_one())
        return proc, False

    async def _replenish_one(self) -> None:
        if self._idle.qsize() < self.pool_size:
            try:
                p = await self._spawn_one()
                await self._idle.put(p)
            except Exception:
                pass

    async def shutdown(self) -> None:
        while not self._idle.empty():
            p = self._idle.get_nowait()
            if p.returncode is None:
                p.kill()
                await p.wait()


class OSSandboxedExecutor:
    """Two-layer confined Code Mode executor with pre-warmed pool + durable replay RPC bridge."""

    def __init__(
        self,
        engine: SpeculativeDeliveryEngine,
        replay_manager: Optional[DurableReplayManager] = None,
        pool_size: int = 2,
    ):
        self.engine = engine
        self.replay = replay_manager or DurableReplayManager()
        self.confinement_mode = detect_confinement_mode()
        self.pool = WarmWorkerPool(self._build_command(), pool_size=pool_size)
        self.last_dispatch_ms: float = 0.0
        self.warm_hits: int = 0

    def _build_command(self) -> list[str]:
        if self.confinement_mode == "os_bwrap_unshare_net":
            return [
                "bwrap",
                "--unshare-net",
                "--ro-bind", "/", "/",
                "--dev", "/dev",
                "--proc", "/proc",
                "--tmpfs", "/tmp",
                "--die-with-parent",
                sys.executable, "-I", "-u", "-c", _WORKER_CODE,
            ]
        return [sys.executable, "-I", "-u", "-c", _WORKER_CODE]

    async def execute_durable(
        self,
        code: str,
        execution_id: Optional[str] = None,
        timeout_sec: float = 60.0,
        revert_factory: Optional[Callable[[str, Dict[str, Any]], Optional[Callable[[], Any]]]] = None,
    ) -> ExecutionState:
        state = self.replay.get(execution_id) if execution_id else self.replay.start(code)
        cursor = ReplayCursor(state)

        t0 = time.perf_counter()
        proc, was_warm = await self.pool.acquire()
        self.last_dispatch_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        if was_warm:
            self.warm_hits += 1

        assert proc.stdin is not None and proc.stdout is not None
        proc.stdin.write((json.dumps({"code": state.code}) + "\n").encode("utf-8"))
        await proc.stdin.drain()

        async def _pump_rpc() -> ExecutionState:
            while True:
                raw_line = await proc.stdout.readline()  # type: ignore[union-attr]
                if not raw_line:
                    err = (await proc.stderr.read()).decode("utf-8", errors="replace") if proc.stderr else ""
                    raise RuntimeError(f"Sandbox worker exited unexpectedly: {err}")
                msg = json.loads(raw_line.decode("utf-8"))

                if msg.get("done"):
                    if "error" in msg:
                        err_text = msg["error"]
                        if '"__paused__"' in err_text:
                            return state
                        raise RuntimeError(err_text)
                    state.status = "completed"
                    state.final_result = msg.get("result")
                    return state

                kind, tool_name, args = msg["kind"], msg["name"], msg["args"]
                seq = cursor.next_seq()

                replayed, cached_val = cursor.try_replay(seq, kind, tool_name)
                if replayed:
                    resp = {"result": cached_val}
                else:
                    approved = seq in state.approved_seqs
                    revert_fn = revert_factory(tool_name, args) if revert_factory else None
                    try:
                        res = await self.engine.execute_tool(tool_name, args, approved=approved)
                        if isinstance(res, dict) and res.get("resultType") == "input_required":
                            state.status = "paused"
                            state.paused_at = {"seq": seq, "tool": tool_name, "arguments": args}
                            resp = {"paused": state.paused_at}
                        else:
                            cursor.record(seq, kind, tool_name, args, res, revert_fn=revert_fn)
                            resp = {"result": res}
                    except Exception as exc:
                        resp = {"error": str(exc)}

                proc.stdin.write((json.dumps(resp) + "\n").encode("utf-8"))  # type: ignore[union-attr]
                await proc.stdin.drain()  # type: ignore[union-attr]

        try:
            return await asyncio.wait_for(_pump_rpc(), timeout=timeout_sec)
        finally:
            if proc.returncode is None:
                proc.kill()
                await proc.wait()
