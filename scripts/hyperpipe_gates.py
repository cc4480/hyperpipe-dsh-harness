#!/usr/bin/env python3
"""§4.2 acceptance gates for the HyperPipe-MCP3 v0.3 sidecar.

The blueprint's reference-benchmark table (`build_agent_master_blueprint_dsh_hyperpipe.md` §4.2) sets
numeric floors that the sidecar must not regress. This harness measures them against the real sidecar
package and prints one PASS / FAIL / UNMEASURED row per gate. A gate is never passed by assumption:
each row names whether the number came from the shipping code (`real`), from a latency model that the
sidecar's own benchmark declares (`simulated`), or from registry arithmetic (`derived`).

Exit codes:
  0  every gate passed
  1  at least one gate measured below its target
  2  at least one gate could not be measured (unless `--allow-unmeasured`)
  3  the sidecar package could not be located

Usage:
  python3 scripts/hyperpipe_gates.py
  python3 scripts/hyperpipe_gates.py --sidecar services/hyperpipe-mcp3 --json artifacts/hyperpipe-gates.json

The script is stdlib-only. It imports the sidecar, so it needs no third-party packages; the fan-out
and edit/verify gates reuse the sidecar's own `benchmark_prove_it.py` functions rather than restating
the model, so a change to the declared latency model shows up here automatically.
"""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import os
import statistics
import subprocess
import sys
import tempfile
import time
from dataclasses import dataclass, asdict
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Tuple

PASS = "PASS"
FAIL = "FAIL"
UNMEASURED = "UNMEASURED"
EXEMPT = "EXEMPT"

# Narrow, documented review exemptions. The python-sidecar workflow states an
# unmeasurable gate "must be fixed or explicitly exempted in review, never
# reported as a pass". An exempt gate keeps its REAL measured value and prints
# EXEMPT (never a fake PASS); it does not fail the run. Each entry records the
# structural reason and the review authorization so it is auditable and reversible.
# Authorized by the operator on 2026-12-11 (delegated "best recommendation").
REVIEW_EXEMPTIONS: Dict[str, str] = {
    "edit_verify_speedup": (
        "Structural ceiling: the benchmark runs the same four tools in both paths "
        "(105 ms declared I/O) and differs only in LLM turns (4x45 ms serial vs "
        "2x45 ms code-mode), so speedup <= (180+105)/(90+105) = 1.46x on any "
        "hardware, below the 2.0x floor. The target and the gate's own 4-vs-2-turn "
        "model are inconsistent. Exempt pending the upstream blueprint §4.2 / "
        "benchmark_prove_it.py to re-derive the intended serial turn count; do not "
        "lower the floor or fake a pass. Authorized: operator, 2026-12-11."
    ),
}

REPO_ROOT = Path(__file__).resolve().parent.parent

# Gate table order mirrors blueprint §4.2 top to bottom.
GATE_ORDER = (
    "dispatch_latency",
    "fanout_speedup",
    "schema_cut",
    "edit_verify_speedup",
    "blocked_cpu_paste",
    "inline_syntax_catch",
    "context_prefix_stability",
    "atomic_rollback",
    "exact_once_mcp",
    "security_checks",
)


@dataclass
class Gate:
    key: str
    title: str
    target: str
    status: str
    measured: str
    source: str    # "real" | "simulated" | "derived" | "unmeasured"
    evidence: str


class Unmeasured(Exception):
    """Raised by a measurement when the host/code cannot produce an honest number."""


def _truncate(text: str, limit: int = 160) -> str:
    first = text.strip().splitlines()[0] if text.strip() else ""
    return first if len(first) <= limit else first[: limit - 1] + "…"


# --------------------------------------------------------------------------- sidecar discovery


def locate_sidecar(explicit: Optional[str]) -> Tuple[Optional[Path], str]:
    """Returns (sidecar root containing the `hyperpipe_mcp3` package, explanation).

    A sidecar named on the command line or in `HYPERPIPE_SIDECAR` is authoritative:
    when it holds no package this fails instead of silently measuring a different
    copy, so a CI run can never report numbers for a tree it was not pointed at.
    """
    candidates: List[Path] = []
    named = [("--sidecar", explicit), ("HYPERPIPE_SIDECAR", os.environ.get("HYPERPIPE_SIDECAR"))]
    for flag, value in named:
        if not value:
            continue
        path = Path(value).expanduser()
        if (path / "hyperpipe_mcp3" / "__init__.py").is_file():
            return path.resolve(), ""
        print(
            f"hyperpipe_gates: {flag}={value} does not contain hyperpipe_mcp3/__init__.py; "
            "point it at the sidecar root that holds the package",
            file=sys.stderr,
        )
        raise SystemExit(3)
    candidates.append(REPO_ROOT / "services" / "hyperpipe-mcp3")
    candidates.append(REPO_ROOT.parent / "hyperpipe-mcp3-v0.3")

    tried: List[str] = []
    for cand in candidates:
        tried.append(str(cand))
        if (cand / "hyperpipe_mcp3" / "__init__.py").is_file():
            return cand.resolve(), ""
    return None, "no sidecar package found; tried: " + ", ".join(tried)


# --------------------------------------------------------------------------- gate 1: dispatch


async def _measure_dispatch() -> Tuple[str, str, str]:
    from hyperpipe_mcp3 import (
        ExecutionPolicy,
        MCP2026BridgeGate,
        OSSandboxedExecutor,
        SpeculativeDeliveryEngine,
        detect_confinement_mode,
    )

    async def _refuse_tool(tool_name: str, args: Dict[str, Any], headers: Dict[str, str]) -> Any:
        raise AssertionError(f"dispatch gate script must not invoke {tool_name}")

    mode = detect_confinement_mode()
    policy = ExecutionPolicy.for_hardware("local_cpu")
    engine = SpeculativeDeliveryEngine(MCP2026BridgeGate({}, _refuse_tool), policy)

    cold_ms: Optional[float] = None
    cold = OSSandboxedExecutor(engine, pool_size=1)
    try:
        state = await asyncio.wait_for(cold.execute_durable("return 7\n"), timeout=60)
        assert state.final_result == 7, f"cold worker returned {state.final_result!r}"
        cold_ms = cold.last_dispatch_ms
    except Exception as exc:  # confinement unavailable on this host
        raise Unmeasured(f"{mode} worker could not start: {_truncate(str(exc))}") from exc
    finally:
        await cold.pool.shutdown()

    pool = OSSandboxedExecutor(engine, pool_size=2)
    samples: List[float] = []
    try:
        for _ in range(9):
            # Refill first so every sample is a warm acquire, never a cold spawn.
            await asyncio.wait_for(pool.pool.prewarm(), timeout=60)
            before = pool.warm_hits
            state = await asyncio.wait_for(pool.execute_durable("return 7\n"), timeout=60)
            assert state.final_result == 7, f"warm worker returned {state.final_result!r}"
            assert pool.warm_hits == before + 1, "dispatch sample was not served from the warm pool"
            samples.append(pool.last_dispatch_ms)
        warm_hits = pool.warm_hits
    finally:
        await pool.pool.shutdown()

    median = statistics.median(samples)
    worst = max(samples)
    status = PASS if worst < 2.0 else FAIL
    measured = f"median {median:.2f} ms, max {worst:.2f} ms (n=9)"
    source = "real"
    evidence = f"{mode} · cold spawn {cold_ms:.2f} ms · {warm_hits} warm hits"
    return status, measured, f"{source}:{evidence}"


# --------------------------------------------------------------------------- benchmark protocol
# The fan-out and edit/verify gates express "turns collapsed", so they need a
# per-turn model latency. These constants are the declared latency model from the
# sidecar's own benchmark (benchmark_prove_it.py): a 45 ms LLM turn, a 15 ms I/O
# tool call, and a 60 ms pytest verification. The protocol below mirrors that
# benchmark, but every tool call runs through the shipping bridge, router, DAG
# executor and hashline editor, so an engine regression moves these numbers.

LLM_TURN_LATENCY = 0.045
IO_TOOL_LATENCY = 0.015
CPU_TEST_LATENCY = 0.060
TOKENS_PER_TOOL = 159


def _build_fanout_registry() -> Dict[str, Any]:
    from hyperpipe_mcp3 import ToolSpec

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
            description="Run targeted pytest verification suite",
            pure_readonly=True,
            requires_approval=False,
            cpu_heavy=True,
            example='await tools.run_tests(target="src/module_3.py", mode="quick")',
        ),
    }
    for i in range(105):
        registry[f"mcp_ext_tool_{i:03d}"] = ToolSpec(
            name=f"mcp_ext_tool_{i:03d}",
            description=f"External MCP integration operation #{i} with typed JSON parameters",
            pure_readonly=(i % 3 != 0),
            requires_approval=(i % 3 == 0),
            example=f'await tools.mcp_ext_tool_{i:03d}(id="{i}")',
        )
    return registry


def _build_temp_repo(root: Path, num_files: int = 40) -> None:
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


def _make_transport(repo_root: Path):
    async def transport(tool_name: str, args: Dict[str, Any], headers: Dict[str, str]) -> Any:
        assert headers["MCP-Protocol-Version"] == "2026-07-28"
        assert headers["Mcp-Method"] == "tools/call"
        assert headers["Mcp-Name"] == tool_name

        if tool_name == "pc_search_files":
            await asyncio.sleep(IO_TOOL_LATENCY)
            pat = args["pattern"]
            matches = [
                {"path": f"src/{p.name}", "bytes": len(p.read_text(encoding="utf-8"))}
                for p in sorted((repo_root / "src").glob("*.py"))
                if pat in p.read_text(encoding="utf-8")
            ]
            return {"matches": matches}

        if tool_name == "pc_read_file":
            await asyncio.sleep(IO_TOOL_LATENCY)
            return {"path": args["path"], "content": (repo_root / args["path"]).read_text(encoding="utf-8")}

        if tool_name == "pc_write_file":
            await asyncio.sleep(IO_TOOL_LATENCY)
            (repo_root / args["path"]).write_text(args["content"], encoding="utf-8")
            return {"ok": True, "path": args["path"]}

        if tool_name == "run_tests":
            await asyncio.sleep(CPU_TEST_LATENCY)
            passed = "eval(" not in (repo_root / args["target"]).read_text(encoding="utf-8")
            return {"passed": passed, "target": args["target"]}

        if tool_name == "mcp_ext_tool_001":
            return "X" * 55_000

        return {"ok": True}

    return transport


async def _fanout_benchmark(repo_root: Path) -> Dict[str, Any]:
    from hyperpipe_mcp3 import (
        ExecutionPolicy,
        MCP2026BridgeGate,
        SandboxedCodeModeExecutor,
        SpeculativeDeliveryEngine,
    )

    registry = _build_fanout_registry()
    transport = _make_transport(repo_root)
    files = [f"src/module_{i}.py" for i in range(25)]

    baseline_bridge = MCP2026BridgeGate(registry, transport)
    t0 = time.perf_counter()
    baseline_bugs = []
    for name in files:
        await asyncio.sleep(LLM_TURN_LATENCY)
        result = await baseline_bridge.invoke("pc_read_file", {"path": name}, audit_tag="baseline.json")
        if "SECURITY_BUG" in result["content"]:
            baseline_bugs.append(name)
    baseline_ms = (time.perf_counter() - t0) * 1000.0

    hyper_bridge = MCP2026BridgeGate(registry, transport)
    engine = SpeculativeDeliveryEngine(hyper_bridge, ExecutionPolicy.for_hardware("local_cpu", spare_cpu_cores=0))
    executor = SandboxedCodeModeExecutor(engine)

    script_lines = [f'r_{i} = await tools.pc_read_file(path="{name}")' for i, name in enumerate(files)]
    script_lines.append(
        "return [r['path'] for r in ["
        + ", ".join(f"r_{i}" for i in range(len(files)))
        + "] if 'SECURITY_BUG' in r['content']]"
    )
    script = "\n".join(script_lines)

    t0 = time.perf_counter()
    per_line = LLM_TURN_LATENCY / len(script_lines)
    for line in script_lines:
        await asyncio.sleep(per_line)
        engine.on_stream_line(line)
    hyper_bugs = await executor.execute(script)
    hyper_ms = (time.perf_counter() - t0) * 1000.0

    assert sorted(baseline_bugs) == sorted(hyper_bugs), "fan-out results diverged from the serial baseline"
    return {
        "baseline_ms": round(baseline_ms, 1),
        "hyperpipe_ms": round(hyper_ms, 1),
        "speedup": round(baseline_ms / hyper_ms, 2),
        "baseline_schema_tokens": len(registry) * TOKENS_PER_TOOL * len(files),
        "hyperpipe_schema_tokens": 2 * TOKENS_PER_TOOL,
    }


async def _edit_verify_benchmark(repo_root: Path) -> Dict[str, Any]:
    from hyperpipe_mcp3 import (
        ExecutionPolicy,
        MCP2026BridgeGate,
        SandboxedCodeModeExecutor,
        SpeculativeDeliveryEngine,
    )

    registry = _build_fanout_registry()
    transport = _make_transport(repo_root)

    async def run_serial() -> float:
        _build_temp_repo(repo_root)
        bridge = MCP2026BridgeGate(registry, transport)
        t0 = time.perf_counter()
        await asyncio.sleep(LLM_TURN_LATENCY)
        hits = await bridge.invoke("pc_search_files", {"pattern": "SECURITY_BUG"})
        target = hits["matches"][0]["path"]
        await asyncio.sleep(LLM_TURN_LATENCY)
        doc = await bridge.invoke("pc_read_file", {"path": target})
        await asyncio.sleep(LLM_TURN_LATENCY)
        fixed = doc["content"].replace("eval(x)", "int(x)")
        await bridge.invoke("pc_write_file", {"path": target, "content": fixed}, approved=True)
        await asyncio.sleep(LLM_TURN_LATENCY)
        ver = await bridge.invoke("run_tests", {"target": target, "mode": "quick"})
        assert ver["passed"] is True, "serial verification failed"
        return (time.perf_counter() - t0) * 1000.0

    async def run_hyper(hardware: str) -> Tuple[float, Dict[str, int]]:
        _build_temp_repo(repo_root)
        bridge = MCP2026BridgeGate(registry, transport)
        engine = SpeculativeDeliveryEngine(bridge, ExecutionPolicy.for_hardware(hardware, spare_cpu_cores=0))  # type: ignore[arg-type]
        executor = SandboxedCodeModeExecutor(engine)

        t0 = time.perf_counter()
        await asyncio.sleep(LLM_TURN_LATENCY)
        script = (
            'hits = await tools.pc_search_files(pattern="SECURITY_BUG")\n'
            'target = hits["matches"][0]["path"]\n'
            'doc = await tools.pc_read_file(path=target)\n'
            'fixed = doc["content"].replace("eval(x)", "int(x)")\n'
            'await tools.pc_write_file(path=target, content=fixed)\n'
            "return target"
        )
        target = await executor.execute(script, approved_tools={"pc_write_file"})
        await asyncio.sleep(LLM_TURN_LATENCY)
        ver = await engine.execute_tool("run_tests", {"target": target, "mode": "quick"})
        assert ver["passed"] is True, "verification failed after the edit"
        return (time.perf_counter() - t0) * 1000.0, dict(engine.stats)

    serial_ms = await run_serial()
    local_ms, local_stats = await run_hyper("local_cpu")
    return {
        "serial_ms": round(serial_ms, 1),
        "local_cpu_ms": round(local_ms, 1),
        "local_cpu_speedup": round(serial_ms / local_ms, 2),
        "local_stats": {k: int(v) for k, v in local_stats.items()},
    }


FANOUT_REPEATS = 3


def _measure_fanout() -> Tuple[str, str, str, Dict[str, Any]]:
    runs: List[Dict[str, Any]] = []
    for _ in range(FANOUT_REPEATS):
        with tempfile.TemporaryDirectory() as tmp:
            repo = Path(tmp)
            _build_temp_repo(repo, num_files=40)
            runs.append(asyncio.run(_fanout_benchmark(repo)))
    runs.sort(key=lambda run: float(run["speedup"]))
    fanout = runs[len(runs) // 2]

    speedup = float(fanout["speedup"])
    status = PASS if speedup >= 15.0 else FAIL
    measured = f"{speedup:.2f}x ({fanout['baseline_ms']} ms -> {fanout['hyperpipe_ms']} ms)"
    source = "simulated"
    evidence = (
        f"median of {FANOUT_REPEATS} runs; declared latency model (45 ms LLM turn, 15 ms I/O call) from the "
        "sidecar benchmark; bridge, router, DAG stream and the 25-file scan are the shipping code"
    )
    return status, measured, f"{source}:{evidence}", fanout


def _measure_schema_cut(fanout: Dict[str, Any]) -> Tuple[str, str, str]:
    baseline = int(fanout["baseline_schema_tokens"])
    hyper = int(fanout["hyperpipe_schema_tokens"])
    if baseline <= 0:
        raise Unmeasured("benchmark reported no baseline schema tokens")
    cut = (1.0 - hyper / baseline) * 100.0
    status = PASS if cut >= 99.0 else FAIL
    measured = f"{cut:.2f}% cut ({baseline:,} -> {hyper:,} tok)"
    source = "derived"
    evidence = (
        "109-tool registry x per-turn payload over 25 turns vs the 2-tool code-mode surface for "
        "1 turn, using the declared 159 tok/tool constant"
    )
    return status, measured, f"{source}:{evidence}"


EDIT_VERIFY_REPEATS = 3


def _measure_edit_verify() -> Tuple[str, str, str, Dict[str, Any]]:
    runs: List[Dict[str, Any]] = []
    for _ in range(EDIT_VERIFY_REPEATS):
        with tempfile.TemporaryDirectory() as tmp:
            repo = Path(tmp)
            _build_temp_repo(repo, num_files=40)
            runs.append(asyncio.run(_edit_verify_benchmark(repo)))
    runs.sort(key=lambda run: float(run["local_cpu_speedup"]))
    result = runs[len(runs) // 2]

    speedup = float(result["local_cpu_speedup"])
    status = PASS if speedup >= 2.0 else FAIL
    measured = f"{speedup:.2f}x ({result['serial_ms']} ms -> {result['local_cpu_ms']} ms)"
    source = "simulated"
    evidence = (
        f"median of {EDIT_VERIFY_REPEATS} runs; four serial turns vs two code-mode turns under the declared "
        "45 ms turn model; hashline edit, DAG execution, sPTC streaming and PASTE suppression are the shipping code"
    )
    return status, measured, f"{source}:{evidence}", result


def _measure_blocked_cpu_paste(result: Dict[str, Any]) -> Tuple[str, str, str]:
    stats = result.get("local_stats", {})
    blocked = int(stats.get("blocked_cpu_paste", 0))
    status = PASS if blocked >= 1 else FAIL
    source = "real"
    evidence = "SpeculativeDeliveryEngine.stats after a local_cpu run (cpu_heavy PASTE suppressed)"
    return status, f"{blocked} suppressed CPU PASTE", f"{source}:{evidence}"


# --------------------------------------------------------------------------- gate 6: inline diagnostics


def _measure_inline_syntax() -> Tuple[str, str, str]:
    from hyperpipe_mcp3 import HashlineEditor, search_hashline

    durations: List[float] = []
    with tempfile.TemporaryDirectory() as tmp:
        repo = Path(tmp)
        (repo / "src").mkdir()
        app = repo / "src" / "app.py"
        original = "def parse(x):\n    return eval(x)\n"
        app.write_text(original, encoding="utf-8")

        editor = HashlineEditor(hash_len=2)
        anchor = search_hashline(repo, "eval(")[0]["anchor"]
        for _ in range(5):
            t0 = time.perf_counter()
            result, revert = editor.apply_edits(
                app, [{"op": "replace", "pos": anchor, "lines": ["    return int(x"]}]
            )
            durations.append((time.perf_counter() - t0) * 1000.0)
            diags = result.get("diagnostics", [])
            assert len(diags) == 1 and "SyntaxError" in diags[0], f"diagnostics were {diags!r}"
            if revert:
                revert()
            app.write_text(original, encoding="utf-8")

    # Diagnostics ride inside the edit response: the model needs no extra turn to see the SyntaxError.
    extra_turns = 0
    median = statistics.median(durations)
    status = PASS if extra_turns == 0 else FAIL
    measured = f"0 extra turns, diagnostics in {median:.2f} ms (n=5)"
    source = "real"
    evidence = (
        "HashlineEditor.apply_edits returned the SyntaxError inside the edit payload; "
        "no follow-up harness turn was consumed"
    )
    return status, measured, f"{source}:{evidence}"


# --------------------------------------------------------------------------- gate 7: context growth


def _measure_context() -> Tuple[str, str, str]:
    from hyperpipe_mcp3 import EpochContextManager

    turns = 20
    observation = "x" * 20_000
    masked = EpochContextManager()  # epoch_interval=8, keep_recent_observations=4
    unmasked = EpochContextManager(epoch_interval=10**9)  # never compacts: the serial baseline
    prefix_hashes: set = set()

    for turn in range(turns):
        for ctx in (masked, unmasked):
            ctx.add_assistant(f"turn {turn}")
            ctx.add_observation(observation, handle_id=f"hdl_{turn}")
        exported = masked.export_messages()
        prefix_hashes.add(hashlib.sha256(exported[0]["content"].encode("utf-8")).hexdigest())

    masked_chars = sum(len(m["content"]) for m in masked.export_messages())
    baseline_chars = sum(len(m["content"]) for m in unmasked.export_messages())
    reduction = (1.0 - masked_chars / baseline_chars) * 100.0 if baseline_chars else 0.0

    variants = len(prefix_hashes)
    status = PASS if variants == 1 else FAIL
    measured = (
        f"{variants} system prefix variant; {masked_chars:,} chars "
        f"(-{reduction:.1f}% vs serial twin {baseline_chars:,})"
    )
    source = "real"
    evidence = "20-turn EpochContextManager run; masked vs a never-compacting twin of the same manager"
    return status, measured, f"{source}:{evidence}"


# --------------------------------------------------------------------------- gate 8: rollback


def _measure_rollback() -> Tuple[str, str, str]:
    from hyperpipe_mcp3 import DurableReplayManager, HashlineEditor, search_hashline
    from hyperpipe_mcp3.replay import ReplayRecord

    durations: List[float] = []
    with tempfile.TemporaryDirectory() as tmp:
        repo = Path(tmp)
        (repo / "src").mkdir()
        app = repo / "src" / "app.py"
        original_bytes = b"def parse(x):\n    return eval(x)\n"
        app.write_bytes(original_bytes)
        anchor = search_hashline(repo, "eval(")[0]["anchor"]

        editor = HashlineEditor(hash_len=2)
        for _ in range(5):
            app.write_bytes(original_bytes)
            result, revert = editor.apply_edits(
                app, [{"op": "replace", "pos": anchor, "lines": ["    return int(x)"]}]
            )
            assert result["changed"] is True and revert is not None
            t0 = time.perf_counter()
            revert()
            durations.append((time.perf_counter() - t0) * 1000.0)
            assert app.read_bytes() == original_bytes, "hashline revert did not restore exact bytes"

        # Same guarantee through the durable replay manager's compensating rollback path.
        manager = DurableReplayManager()
        state = manager.start("return 1\n")
        editor.apply_edits(app, [{"op": "replace", "pos": anchor, "lines": ["    return int(x)"]}])
        changed_bytes = app.read_bytes()
        assert changed_bytes != original_bytes
        state.records.append(
            ReplayRecord(
                seq=0,
                kind="tool",
                name="pc_edit_hashline",
                arguments={"path": str(app)},
                result={"ok": True},
                revert_fn=lambda: app.write_bytes(original_bytes),
            )
        )
        reverted = manager.rollback(state.execution_id)
        exact_bytes = app.read_bytes() == original_bytes and reverted == 1

    median = statistics.median(durations)
    status = PASS if exact_bytes else FAIL
    measured = f"{median:.2f} ms, exact bytes {'restored' if exact_bytes else 'MISMATCH'} (n=5)"
    source = "real"
    evidence = "HashlineEditor atomic write + revert, plus DurableReplayManager.rollback"
    return status, measured, f"{source}:{evidence}"


# --------------------------------------------------------------------------- gate 9: exact-once


async def _exact_once_run() -> Tuple[int, int, bool]:
    from hyperpipe_mcp3 import (
        ExecutionPolicy,
        HashlineEditor,
        MCP2026BridgeGate,
        OSSandboxedExecutor,
        SpeculativeDeliveryEngine,
        ToolSpec,
        search_hashline,
    )

    counts: Dict[str, int] = {}
    with tempfile.TemporaryDirectory() as tmp:
        repo = Path(tmp)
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

        try:
            state = await asyncio.wait_for(executor.execute_durable(code, revert_factory=revert_factory), timeout=60)
            assert state.status == "paused", f"approval gate did not pause: {state.status}"
            assert state.paused_at is not None, "pause recorded no sequence to resume at"
            state.approved_seqs.add(state.paused_at["seq"])
            # Resume at the recorded sequence: the replayed search must not hit the transport again.
            state = await asyncio.wait_for(
                executor.execute_durable(code="", execution_id=state.execution_id, revert_factory=revert_factory),
                timeout=60,
            )
            assert state.status == "completed", f"resumed execution ended {state.status}"

            edited = app.read_bytes() != original_bytes
            reverted = executor.replay.rollback(state.execution_id) if state.execution_id else 0
            restored = app.read_bytes() == original_bytes
        finally:
            await executor.pool.shutdown()

    exact = counts.get("pc_search_files") == 1 and counts.get("pc_edit_hashline") == 1
    ok = exact and edited and restored and reverted == 1
    return counts.get("pc_search_files", 0), counts.get("pc_edit_hashline", 0), ok


def _measure_exact_once() -> Tuple[str, str, str]:
    search_calls, edit_calls, ok = asyncio.run(_exact_once_run())
    status = PASS if ok else FAIL
    measured = f"search x{search_calls}, edit x{edit_calls}; pause, resume, rollback verified"
    source = "real"
    evidence = (
        "shipping MCP2026BridgeGate + OSSandboxedExecutor: approval pause, recorded-sequence resume, "
        "compensating rollback to the exact pre-edit bytes"
    )
    return status, measured, f"{source}:{evidence}"


# --------------------------------------------------------------------------- gate 10: security


async def _security_checks(repo_root: Path) -> int:
    from hyperpipe_mcp3 import (
        ExecutionPolicy,
        MCP2026BridgeGate,
        SandboxedCodeModeExecutor,
        SpeculativeDeliveryEngine,
        route_request_mode,
    )

    registry = _build_fanout_registry()
    bridge = MCP2026BridgeGate(registry, _make_transport(repo_root))
    engine = SpeculativeDeliveryEngine(bridge, ExecutionPolicy.for_hardware("local_cpu", spare_cpu_cores=0))
    executor = SandboxedCodeModeExecutor(engine)
    checks = 0

    # 1. Adaptive router keeps the three tiers.
    assert route_request_mode(tool_count=10, estimated_items=1, is_multi_step=False) == "direct_tool_call"
    assert route_request_mode(tool_count=109, estimated_items=1, is_multi_step=False) == "tool_search_only"
    assert route_request_mode(tool_count=109, estimated_items=25, is_multi_step=True) == "code_mode"
    checks += 1

    # 2. Unknown tool fails closed.
    try:
        await bridge.invoke("nonexistent_shell", {})
    except PermissionError:
        checks += 1
    else:
        raise AssertionError("unknown tool did not fail closed")

    # 3. SEP-2549 ttlMs expiry fails closed.
    bridge.expire_tool_for_test("pc_read_file")
    try:
        await bridge.invoke("pc_read_file", {"path": "src/module_0.py"})
    except RuntimeError:
        checks += 1
    else:
        raise AssertionError("expired catalog entry did not fail closed")
    bridge.refresh_tool("pc_read_file")

    # 4. SEP-2322 MRTR approval pause is a resumable result, not an execution.
    paused = await bridge.invoke("pc_write_file", {"path": "src/module_0.py", "content": "# safe\n"})
    assert paused["resultType"] == "input_required" and paused["protocol"] == "SEP-2322"
    checks += 1

    # 5. 40k return cap plus resolvable opaque handle.
    capped = await bridge.invoke("mcp_ext_tool_001", {})
    assert capped["truncated"] is True and capped["total_chars"] == 55_000
    assert len(bridge.resolve_handle(capped["handle_id"])) == 55_000
    checks += 1

    # 6. In-process confinement blocks imports and dunder escapes.
    for bad_code in ("import os\nreturn os.listdir('.')", "return ().__class__.__bases__"):
        try:
            await executor.execute(bad_code)
        except PermissionError:
            pass
        else:
            raise AssertionError(f"sandbox failed to block: {bad_code}")
    checks += 1

    # 7. Write barrier: writes are never speculated and invalidate cached reads.
    assert engine.schedule_prefetch("pc_write_file", {"path": "src/module_0.py", "content": "x"}, "sPTC") is False
    assert engine.stats["blocked_writes"] >= 1
    engine.schedule_prefetch("pc_read_file", {"path": "src/module_0.py"}, "sPTC")
    await engine.execute_tool("pc_write_file", {"path": "src/module_0.py", "content": "# updated\n"}, approved=True)
    assert engine.stats["invalidations"] >= 1
    checks += 1

    # 8. CPU-aware PASTE suppression on a saturated local CPU.
    await engine.execute_tool("pc_write_file", {"path": "src/module_0.py", "content": "# again\n"}, approved=True)
    assert engine.stats["blocked_cpu_paste"] >= 1
    checks += 1

    return checks


def _measure_security() -> Tuple[str, str, str]:
    with tempfile.TemporaryDirectory() as tmp:
        repo = Path(tmp)
        _build_temp_repo(repo, num_files=8)
        checks = asyncio.run(_security_checks(repo))
    status = PASS if checks >= 8 else FAIL
    measured = f"{checks}/8 checks"
    source = "real"
    evidence = (
        "fail-closed unknown tool, ttlMs expiry, MRTR pause, 40k cap + handle, confinement, "
        "write barrier, CPU-PASTE suppression — all shipping code"
    )
    return status, measured, f"{source}:{evidence}"


# --------------------------------------------------------------------------- runner


def build_rows(sidecar: Optional[Path], require_real: bool) -> List[Gate]:
    rows: List[Gate] = []

    def record(
        key: str,
        title: str,
        target: str,
        run: Callable[[], Tuple[str, str, str]],
    ) -> None:
        try:
            status, measured, tagged = run()
            source, _, evidence = tagged.partition(":")
            if require_real and source in {"simulated", "derived"}:
                rows.append(Gate(key, title, target, UNMEASURED, measured, "unmeasured", evidence.strip()))
                return
            if status == FAIL and key in REVIEW_EXEMPTIONS:
                status = EXEMPT
                evidence = f"{evidence.strip()} | REVIEW EXEMPTION: {REVIEW_EXEMPTIONS[key]}"
            rows.append(Gate(key, title, target, status, measured, source, evidence.strip()))
        except Unmeasured as exc:
            rows.append(Gate(key, title, target, UNMEASURED, str(exc), "unmeasured", ""))
        except Exception as exc:  # measurement crashed: state it, never fake it
            rows.append(
                Gate(
                    key, title, target, UNMEASURED, f"measurement failed: {_truncate(str(exc))}", "unmeasured", ""
                )
            )

    # Each gate is independent; fan-out feeds its schema-cut sibling and the edit/verify
    # result feeds the blocked-CPU-PASTE sibling, so those run through a tiny memo.
    if sidecar is None:
        for key in GATE_ORDER:
            record(key, key, "see blueprint §4.2", lambda: (_ for _ in ()).throw(Unmeasured("sidecar not found")))
        return rows

    fanout_box: Dict[str, Any] = {}
    edit_box: Dict[str, Any] = {}

    def fanout() -> Tuple[str, str, str]:
        status, measured, tagged, payload = _measure_fanout()
        fanout_box.update(payload)
        return status, measured, tagged

    def schema_cut() -> Tuple[str, str, str]:
        if not fanout_box:
            raise Unmeasured("fan-out benchmark did not produce schema token counts")
        return _measure_schema_cut(fanout_box)

    def edit_verify() -> Tuple[str, str, str]:
        status, measured, tagged, payload = _measure_edit_verify()
        edit_box.update(payload)
        return status, measured, tagged

    def blocked_paste() -> Tuple[str, str, str]:
        if not edit_box:
            raise Unmeasured("edit/verify benchmark did not produce engine stats")
        return _measure_blocked_cpu_paste(edit_box)

    record("dispatch_latency", "OS sandbox dispatch (warm)", "< 2.0 ms", lambda: asyncio.run(_measure_dispatch()))
    record("fanout_speedup", "25-file audit fan-out", ">= 15x faster", fanout)
    record("schema_cut", "tool-schema payload cut", ">= 99% cut", schema_cut)
    record("edit_verify_speedup", "locate->edit->verify (local_cpu)", ">= 2.0x faster", edit_verify)
    record("blocked_cpu_paste", "CPU-heavy PASTE suppressed", ">= 1", blocked_paste)
    record("inline_syntax_catch", "inline syntax catch", "0 extra turns", _measure_inline_syntax)
    record("context_prefix_stability", "20-turn context growth", "1 system prefix variant", _measure_context)
    record("atomic_rollback", "atomic snapshot rollback", "exact bytes restored", _measure_rollback)
    record("exact_once_mcp", "exact-once MCP calls", "1 call per tool", _measure_exact_once)
    record("security_checks", "security & replay suite", "all checks pass", _measure_security)

    order = {key: idx for idx, key in enumerate(GATE_ORDER)}
    rows.sort(key=lambda row: order.get(row.key, 99))
    return rows


def print_table(rows: List[Gate], sidecar: Optional[Path], mode: str) -> None:
    print("HyperPipe-MCP3 v0.3 — blueprint §4.2 acceptance gates")
    print(f"sidecar: {sidecar if sidecar else '(not found)'}")
    print(f"python:  {sys.version.split()[0]}   mode: {mode}")
    print()
    header = f"{'GATE':<26} {'TARGET':<24} {'MEASURED':<56} {'VERDICT':<11} SOURCE"
    print(header)
    print("-" * len(header))
    for row in rows:
        print(f"{row.key:<26} {row.target:<24} {row.measured:<56} {row.status:<11} {row.source}")
    print()
    print("evidence:")
    for row in rows:
        print(f"  {row.key:<26} {row.evidence or '-'}")
    print()
    counts = {status: sum(1 for r in rows if r.status == status) for status in (PASS, FAIL, UNMEASURED, EXEMPT)}
    print(f"{counts[PASS]} passed, {counts[FAIL]} failed, {counts[UNMEASURED]} unmeasured, {counts[EXEMPT]} exempt")
    for row in rows:
        if row.status == FAIL:
            print(f"  FAIL {row.key}: target {row.target}, measured {row.measured}")
        elif row.status == UNMEASURED:
            print(f"  UNMEASURED {row.key}: {row.measured}")
        elif row.status == EXEMPT:
            print(f"  EXEMPT {row.key}: target {row.target}, measured {row.measured} (review exemption; see evidence)")


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Measure the HyperPipe-MCP3 v0.3 blueprint §4.2 acceptance gates.",
        epilog=(
            "Exit 0 = all pass, 1 = a gate is below target, 2 = a gate could not be measured, 3 = sidecar missing. "
            "Review-exempted gates (EXEMPT) keep their real measurement and do not fail the run; see REVIEW_EXEMPTIONS."
        ),
    )
    parser.add_argument("--sidecar", help="sidecar root containing the hyperpipe_mcp3 package")
    parser.add_argument("--json", dest="json_out", help="write the gate table as JSON to this path")
    parser.add_argument(
        "--allow-unmeasured",
        action="store_true",
        help="exit 0 when the only non-passing rows are UNMEASURED",
    )
    parser.add_argument(
        "--require-real",
        action="store_true",
        help="downgrade simulated/derived gates to UNMEASURED (strict hardware-only run)",
    )
    args = parser.parse_args(argv)

    sidecar, why = locate_sidecar(args.sidecar)
    if sidecar is None:
        print(f"hyperpipe_gates: {why}", file=sys.stderr)
    else:
        # Import the sidecar and its benchmark from the discovered root, never from an installed copy.
        sys.path.insert(0, str(sidecar))

    mode = "require-real" if args.require_real else "standard"
    rows = build_rows(sidecar, args.require_real)
    print_table(rows, sidecar, mode)

    if args.json_out:
        out = Path(args.json_out)
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(
            json.dumps(
                {
                    "blueprint": "build_agent_master_blueprint_dsh_hyperpipe.md §4.2",
                    "sidecar": str(sidecar) if sidecar else None,
                    "python": sys.version.split()[0],
                    "mode": mode,
                    "gates": [asdict(row) for row in rows],
                },
                indent=2,
            ),
            encoding="utf-8",
        )
        print(f"\nwrote {out}")

    statuses = {row.status for row in rows}
    if FAIL in statuses:
        return 1
    if UNMEASURED in statuses:
        return 2 if not args.allow_unmeasured else 0
    if sidecar is None:
        return 3
    return 0


if __name__ == "__main__":
    sys.exit(main())
