#!/usr/bin/env python3
"""Full-harness v0.3 acceptance suite for the HyperPipe-MCP3 sidecar.

This is the vendored suite the ``python-sidecar`` CI lane locates and runs
(``python3 test_full_harness_v03.py`` from this directory). It proves the
blueprint §4.2 invariants against the *shipping* sidecar code, not a model of
it: every assertion exercises ``hyperpipe_mcp3`` as vendored. A regression in
the bridge, router, sandbox, hashline editor, replay manager, context manager
or the NDJSON worker fails a test here.

Stdlib-only, Python 3.10. No third-party packages, no network, no API key.
The suite owns every temporary path and child process it acquires and tears
them down, so it passes beside the other gates in the same job.

Coverage (one TestCase per invariant):
  * router tiers           direct_tool_call / tool_search_only / code_mode
  * bridge security        fail-closed unknown tool, ttlMs expiry, MRTR pause,
                           40k cap + resolvable handle, write barrier, CPU-PASTE
  * sandbox confinement    import and dunder escapes blocked
  * hashline editing       exact-byte revert, inline SyntaxError diagnostics
  * durable rollback       compensating rollback restores exact pre-edit bytes
  * context stability      one frozen system prefix across 20 turns, masked growth
  * exact-once MCP         approval pause -> recorded-sequence resume -> rollback,
                           one transport call per tool (replay never re-invokes)
  * worker NDJSON contract ready handshake, tool round-trip, paused reply

Usage: python3 test_full_harness_v03.py
"""

from __future__ import annotations

import asyncio
import hashlib
import json
import os
import pathlib
import subprocess
import sys
import tempfile
import unittest
from typing import Any, Callable, Dict, List, Optional

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from hyperpipe_mcp3 import (  # noqa: E402
    DurableReplayManager,
    EpochContextManager,
    ExecutionPolicy,
    HashlineEditor,
    MCP2026BridgeGate,
    OSSandboxedExecutor,
    SandboxedCodeModeExecutor,
    SpeculativeDeliveryEngine,
    ToolSpec,
    detect_confinement_mode,
    route_request_mode,
    search_hashline,
)
from hyperpipe_mcp3.replay import ReplayRecord  # noqa: E402

WORKER = ROOT / "hyperpipe_worker.py"
CLEAN_ENV = {
    "PATH": "/usr/local/bin:/usr/bin:/bin",
    "PYTHONNOUSERSITE": "1",
    "PYTHONDONTWRITEBYTECODE": "1",
}


# --------------------------------------------------------------------------- fixtures


def build_registry() -> Dict[str, Any]:
    """The four-tool code-mode surface plus one large-return external tool."""
    registry: Dict[str, Any] = {
        "pc_search_files": ToolSpec(
            name="pc_search_files",
            description="Search files in workspace by substring pattern",
            pure_readonly=True,
            requires_approval=False,
            example='await tools.pc_search_files(pattern="SECURITY_BUG")',
        ),
        "pc_read_file": ToolSpec(
            name="pc_read_file",
            description="Read UTF-8 text content of a workspace file",
            pure_readonly=True,
            requires_approval=False,
            example='await tools.pc_read_file(path="src/module_3.py")',
        ),
        "pc_write_file": ToolSpec(
            name="pc_write_file",
            description="Write updated content to a workspace file",
            pure_readonly=False,
            requires_approval=True,
            example='await tools.pc_write_file(path="src/module_3.py", content="...")',
        ),
        "run_tests": ToolSpec(
            name="run_tests",
            description="Run targeted verification suite",
            pure_readonly=True,
            requires_approval=False,
            cpu_heavy=True,
            example='await tools.run_tests(target="src/module_3.py", mode="quick")',
        ),
        "mcp_ext_tool_001": ToolSpec(
            name="mcp_ext_tool_001",
            description="External MCP operation with a large return payload",
            pure_readonly=True,
            requires_approval=False,
            example='await tools.mcp_ext_tool_001(id="1")',
        ),
    }
    return registry


def build_temp_repo(root: pathlib.Path, num_files: int = 8) -> None:
    src = root / "src"
    src.mkdir(parents=True, exist_ok=True)
    for i in range(num_files):
        is_bug = i in {3, 11, 19, 27, 34}
        body = (
            f"# module_{i}.py\n"
            f"def handle_{i}(x):\n"
            + ("    # SECURITY_BUG: unsanitized_input\n    return eval(x)\n" if is_bug else "    return x + 1\n")
        )
        (src / f"module_{i}.py").write_text(body, encoding="utf-8")


def make_transport(repo_root: pathlib.Path) -> Callable[..., Any]:
    """In-process MCP transport over the temp repo (no latency model here)."""

    async def transport(tool_name: str, args: Dict[str, Any], headers: Dict[str, str]) -> Any:
        assert headers["MCP-Protocol-Version"] == "2026-07-28"
        assert headers["Mcp-Method"] == "tools/call"
        assert headers["Mcp-Name"] == tool_name
        if tool_name == "pc_search_files":
            pat = args["pattern"]
            matches = [
                {"path": f"src/{p.name}", "bytes": len(p.read_text(encoding="utf-8"))}
                for p in sorted((repo_root / "src").glob("*.py"))
                if pat in p.read_text(encoding="utf-8")
            ]
            return {"matches": matches}
        if tool_name == "pc_read_file":
            return {"path": args["path"], "content": (repo_root / args["path"]).read_text(encoding="utf-8")}
        if tool_name == "pc_write_file":
            (repo_root / args["path"]).write_text(args["content"], encoding="utf-8")
            return {"ok": True, "path": args["path"]}
        if tool_name == "run_tests":
            passed = "eval(" not in (repo_root / args["target"]).read_text(encoding="utf-8")
            return {"passed": passed, "target": args["target"]}
        if tool_name == "mcp_ext_tool_001":
            return "X" * 55_000
        return {"ok": True}

    return transport


def worker_argv(script: Optional[pathlib.Path] = None) -> List[str]:
    """Build the worker argv the way sandbox_os._build_command does."""
    tail = [sys.executable, "-I", "-u", str(script or WORKER)]
    if detect_confinement_mode() == "os_bwrap_unshare_net":
        return ["bwrap", "--unshare-net", "--ro-bind", "/", "/", "--dev", "/dev", "--proc", "/proc",
                "--tmpfs", "/tmp", "--die-with-parent", *tail]
    return tail


# --------------------------------------------------------------------------- tests


class TestRouterTiers(unittest.TestCase):
    def test_three_tiers(self) -> None:
        self.assertEqual(route_request_mode(tool_count=10, estimated_items=1, is_multi_step=False), "direct_tool_call")
        self.assertEqual(route_request_mode(tool_count=109, estimated_items=1, is_multi_step=False), "tool_search_only")
        self.assertEqual(route_request_mode(tool_count=109, estimated_items=25, is_multi_step=True), "code_mode")


class TestBridgeSecurity(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.repo = pathlib.Path(self._tmp.name)
        build_temp_repo(self.repo)
        self.bridge = MCP2026BridgeGate(build_registry(), make_transport(self.repo))
        self.engine = SpeculativeDeliveryEngine(
            self.bridge, ExecutionPolicy.for_hardware("local_cpu", spare_cpu_cores=0)
        )

    def tearDown(self) -> None:
        self._tmp.cleanup()

    def test_unknown_tool_fails_closed(self) -> None:
        with self.assertRaises(PermissionError):
            asyncio.run(self.bridge.invoke("nonexistent_shell", {}))

    def test_ttl_expiry_fails_closed_then_refresh(self) -> None:
        async def scenario() -> None:
            self.bridge.expire_tool_for_test("pc_read_file")
            with self.assertRaises(RuntimeError):
                await self.bridge.invoke("pc_read_file", {"path": "src/module_0.py"})
            self.bridge.refresh_tool("pc_read_file")
            doc = await self.bridge.invoke("pc_read_file", {"path": "src/module_0.py"})
            self.assertIn("content", doc)

        asyncio.run(scenario())

    def test_mrtr_approval_pause_is_resumable_not_executed(self) -> None:
        target = self.repo / "src" / "module_0.py"
        before = target.read_bytes()
        paused = asyncio.run(self.bridge.invoke("pc_write_file", {"path": "src/module_0.py", "content": "# safe\n"}))
        self.assertEqual(paused["resultType"], "input_required")
        self.assertEqual(paused["protocol"], "SEP-2322")
        self.assertEqual(target.read_bytes(), before, "a paused write must not touch the file")

    def test_return_cap_and_resolvable_handle(self) -> None:
        capped = asyncio.run(self.bridge.invoke("mcp_ext_tool_001", {}))
        self.assertIs(capped["truncated"], True)
        self.assertEqual(capped["total_chars"], 55_000)
        self.assertEqual(len(self.bridge.resolve_handle(capped["handle_id"])), 55_000)

    def test_write_barrier_and_invalidation(self) -> None:
        async def scenario() -> None:
            self.assertFalse(
                self.engine.schedule_prefetch("pc_write_file", {"path": "src/module_0.py", "content": "x"}, "sPTC")
            )
            self.assertGreaterEqual(self.engine.stats["blocked_writes"], 1)
            self.engine.schedule_prefetch("pc_read_file", {"path": "src/module_0.py"}, "sPTC")
            await self.engine.execute_tool("pc_write_file", {"path": "src/module_0.py", "content": "# updated\n"}, approved=True)
            self.assertGreaterEqual(self.engine.stats["invalidations"], 1)

        asyncio.run(scenario())

    def test_cpu_heavy_paste_suppressed(self) -> None:
        async def scenario() -> None:
            await self.engine.execute_tool("pc_write_file", {"path": "src/module_0.py", "content": "# again\n"}, approved=True)
            self.assertGreaterEqual(self.engine.stats["blocked_cpu_paste"], 1)

        asyncio.run(scenario())


class TestSandboxConfinement(unittest.TestCase):
    def test_import_and_dunder_escapes_blocked(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            repo = pathlib.Path(tmp)
            build_temp_repo(repo)
            bridge = MCP2026BridgeGate(build_registry(), make_transport(repo))
            engine = SpeculativeDeliveryEngine(bridge, ExecutionPolicy.for_hardware("local_cpu", spare_cpu_cores=0))
            executor = SandboxedCodeModeExecutor(engine)
            for bad_code in ("import os\nreturn os.listdir('.')", "return ().__class__.__bases__"):
                with self.assertRaises(PermissionError, msg=f"sandbox failed to block: {bad_code}"):
                    asyncio.run(executor.execute(bad_code))


class TestHashlineEditing(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.repo = pathlib.Path(self._tmp.name)
        (self.repo / "src").mkdir()
        self.app = self.repo / "src" / "app.py"
        self.original = b"def parse(x):\n    return eval(x)\n"
        self.app.write_bytes(self.original)
        self.editor = HashlineEditor(hash_len=2)
        self.anchor = search_hashline(self.repo, "eval(")[0]["anchor"]

    def tearDown(self) -> None:
        self._tmp.cleanup()

    def test_replace_changes_then_revert_restores_exact_bytes(self) -> None:
        result, revert = self.editor.apply_edits(
            self.app, [{"op": "replace", "pos": self.anchor, "lines": ["    return int(x)"]}]
        )
        self.assertIs(result["changed"], True)
        self.assertIsNotNone(revert)
        self.assertNotEqual(self.app.read_bytes(), self.original)
        revert()
        self.assertEqual(self.app.read_bytes(), self.original)

    def test_inline_syntax_diagnostics_need_no_extra_turn(self) -> None:
        result, revert = self.editor.apply_edits(
            self.app, [{"op": "replace", "pos": self.anchor, "lines": ["    return int(x"]}]
        )
        diags = result.get("diagnostics", [])
        self.assertEqual(len(diags), 1)
        self.assertIn("SyntaxError", diags[0])
        if revert:
            revert()
        self.assertEqual(self.app.read_bytes(), self.original)


class TestDurableRollback(unittest.TestCase):
    def test_compensating_rollback_restores_exact_bytes(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            repo = pathlib.Path(tmp)
            (repo / "src").mkdir()
            app = repo / "src" / "app.py"
            original = b"def parse(x):\n    return eval(x)\n"
            app.write_bytes(original)
            anchor = search_hashline(repo, "eval(")[0]["anchor"]
            editor = HashlineEditor(hash_len=2)

            manager = DurableReplayManager()
            state = manager.start("return 1\n")
            editor.apply_edits(app, [{"op": "replace", "pos": anchor, "lines": ["    return int(x)"]}])
            self.assertNotEqual(app.read_bytes(), original)
            state.records.append(
                ReplayRecord(
                    seq=0,
                    kind="tool",
                    name="pc_edit_hashline",
                    arguments={"path": str(app)},
                    result={"ok": True},
                    revert_fn=lambda: app.write_bytes(original),
                )
            )
            reverted = manager.rollback(state.execution_id)
            self.assertEqual(reverted, 1)
            self.assertEqual(app.read_bytes(), original)


class TestContextStability(unittest.TestCase):
    def test_one_frozen_prefix_and_masked_growth(self) -> None:
        turns = 20
        observation = "x" * 20_000
        masked = EpochContextManager()
        unmasked = EpochContextManager(epoch_interval=10**9)
        prefix_hashes = set()
        for turn in range(turns):
            for ctx in (masked, unmasked):
                ctx.add_assistant(f"turn {turn}")
                ctx.add_observation(observation, handle_id=f"hdl_{turn}")
            exported = masked.export_messages()
            prefix_hashes.add(hashlib.sha256(exported[0]["content"].encode("utf-8")).hexdigest())
        self.assertEqual(len(prefix_hashes), 1, "system prefix must stay frozen across turns")
        masked_chars = sum(len(m["content"]) for m in masked.export_messages())
        baseline_chars = sum(len(m["content"]) for m in unmasked.export_messages())
        self.assertLess(masked_chars, baseline_chars, "epoch masking must shrink context vs the serial twin")


class TestExactOnceMCP(unittest.TestCase):
    def test_pause_resume_rollback_invokes_each_tool_once(self) -> None:
        counts: Dict[str, int] = {}
        with tempfile.TemporaryDirectory() as tmp:
            repo = pathlib.Path(tmp)
            (repo / "src").mkdir()
            app = repo / "src" / "app.py"
            original_bytes = b"def parse(x):\n    return eval(x)\n"
            app.write_bytes(original_bytes)
            editor = HashlineEditor(hash_len=2)

            async def transport(tool_name: str, args: Dict[str, Any], headers: Dict[str, str]) -> Any:
                counts[tool_name] = counts.get(tool_name, 0) + 1
                if tool_name == "pc_search_files":
                    return {"matches": search_hashline(repo, args["pattern"])}
                if tool_name == "pc_edit_hashline":
                    result, _ = editor.apply_edits(repo / args["path"], args["edits"])
                    return result
                raise AssertionError(f"unexpected tool {tool_name}")

            registry = {
                "pc_search_files": ToolSpec(
                    name="pc_search_files",
                    description="Search workspace files by substring pattern",
                    pure_readonly=True,
                    requires_approval=False,
                    example='await tools.pc_search_files(pattern="eval(")',
                ),
                "pc_edit_hashline": ToolSpec(
                    name="pc_edit_hashline",
                    description="Apply LINE#HASH edits with inline syntax diagnostics",
                    pure_readonly=False,
                    requires_approval=True,
                    example='await tools.pc_edit_hashline(path="src/app.py", edits=[...])',
                ),
            }

            def revert_factory(tool_name: str, args: Dict[str, Any]) -> Optional[Callable[[], Any]]:
                if tool_name != "pc_edit_hashline":
                    return None
                target = repo / str(args["path"])
                before = target.read_bytes()

                def revert() -> None:
                    target.write_bytes(before)

                return revert

            bridge = MCP2026BridgeGate(registry, transport)
            engine = SpeculativeDeliveryEngine(bridge, ExecutionPolicy.for_hardware("local_cpu"))
            executor = OSSandboxedExecutor(engine, pool_size=1)
            code = (
                'hits = await tools.pc_search_files(pattern="eval(")\n'
                'anchor = hits["matches"][0]["anchor"]\n'
                'res = await tools.pc_edit_hashline(path="src/app.py", '
                'edits=[{"op": "replace", "pos": anchor, "lines": ["    return int(x)"]}])\n'
                "return res"
            )

            async def scenario() -> None:
                try:
                    state = await asyncio.wait_for(
                        executor.execute_durable(code, revert_factory=revert_factory), timeout=60
                    )
                    self.assertEqual(state.status, "paused", f"approval gate did not pause: {state.status}")
                    self.assertIsNotNone(state.paused_at, "pause recorded no sequence to resume at")
                    state.approved_seqs.add(state.paused_at["seq"])
                    state = await asyncio.wait_for(
                        executor.execute_durable(code="", execution_id=state.execution_id, revert_factory=revert_factory),
                        timeout=60,
                    )
                    self.assertEqual(state.status, "completed", f"resumed execution ended {state.status}")
                    self.assertNotEqual(app.read_bytes(), original_bytes, "the approved edit must land")
                    reverted = executor.replay.rollback(state.execution_id) if state.execution_id else 0
                    self.assertEqual(reverted, 1)
                    self.assertEqual(app.read_bytes(), original_bytes, "rollback must restore exact pre-edit bytes")
                finally:
                    await executor.pool.shutdown()

            asyncio.run(scenario())

        self.assertEqual(counts.get("pc_search_files"), 1, "replayed search must not re-hit the transport")
        self.assertEqual(counts.get("pc_edit_hashline"), 1, "the edit must run exactly once")


class TestWorkerNDJSONContract(unittest.TestCase):
    """Drive the real shipping worker as the host over NDJSON (blueprint §3.1)."""

    def _spawn(self) -> subprocess.Popen:
        return subprocess.Popen(
            worker_argv(),
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            env=CLEAN_ENV,
            cwd=str(ROOT),
        )

    @staticmethod
    def _read(proc: subprocess.Popen) -> dict:
        assert proc.stdout is not None
        line = proc.stdout.readline()
        if not line:
            err = proc.stderr.read().decode("utf-8", errors="replace") if proc.stderr else ""
            raise AssertionError(f"worker closed the channel: {err}")
        return json.loads(line)

    @staticmethod
    def _write(proc: subprocess.Popen, payload: dict) -> None:
        assert proc.stdin is not None
        proc.stdin.write((json.dumps(payload) + "\n").encode("utf-8"))
        proc.stdin.flush()

    @staticmethod
    def _close(proc: subprocess.Popen) -> None:
        if proc.poll() is None:
            proc.kill()
        proc.wait()
        for pipe in (proc.stdin, proc.stdout, proc.stderr):
            if pipe is not None:
                pipe.close()

    def test_handshake_and_tool_roundtrip(self) -> None:
        proc = self._spawn()
        try:
            self.assertEqual(self._read(proc), {"ready": True})
            self._write(proc, {"code": "first = await tools.echo(text='hi')\nreturn first.upper()\n"})
            self.assertEqual(self._read(proc), {"kind": "tool", "name": "echo", "args": {"text": "hi"}})
            self._write(proc, {"result": "hi"})
            self.assertEqual(self._read(proc), {"done": True, "result": "HI"})
        finally:
            self._close(proc)

    def test_paused_reply_surfaces_as_paused_error(self) -> None:
        proc = self._spawn()
        try:
            self.assertEqual(self._read(proc), {"ready": True})
            self._write(proc, {"code": "return await tools.edit(path='a.txt', text='x')\n"})
            call = self._read(proc)
            self.assertEqual(call["kind"], "tool")
            self.assertEqual(call["name"], "edit")
            paused = {"seq": 0, "tool": "edit", "arguments": {"path": "a.txt", "text": "x"}}
            self._write(proc, {"paused": paused})
            done = self._read(proc)
            self.assertIs(done.get("done"), True)
            self.assertIn("__paused__", done["error"])
            self.assertEqual(json.loads(done["error"])["__paused__"], paused)
        finally:
            self._close(proc)

    def test_confinement_mode_is_known(self) -> None:
        self.assertIn(detect_confinement_mode(), {"os_bwrap_unshare_net", "subprocess_isolated"})


if __name__ == "__main__":
    unittest.main(verbosity=2)
