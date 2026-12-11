"""Deterministic AST DAG parallelizer + restricted in-process Code Mode sandbox."""

from __future__ import annotations

import ast
import asyncio
from typing import Any, Dict, List, Tuple

from .speculator import SpeculativeDeliveryEngine

# Strict in-process allowlist (Layer 1 confinement; pair with bwrap --unshare-net on Linux)
SAFE_BUILTINS: Dict[str, Any] = {
    "len": len,
    "range": range,
    "enumerate": enumerate,
    "zip": zip,
    "min": min,
    "max": max,
    "sum": sum,
    "sorted": sorted,
    "list": list,
    "dict": dict,
    "set": set,
    "tuple": tuple,
    "str": str,
    "int": int,
    "float": float,
    "bool": bool,
    "abs": abs,
    "round": round,
    "any": any,
    "all": all,
    "isinstance": isinstance,
}


class ToolsProxy:
    """Namespace injected as `tools` inside the Code Mode sandbox."""

    def __init__(self, engine: SpeculativeDeliveryEngine, approved_tools: Optional[set] = None):
        self._engine = engine
        self._approved_tools = approved_tools or set()

    def __getattr__(self, tool_name: str):
        async def _call(**kwargs: Any) -> Any:
            return await self._engine.execute_tool(
                tool_name,
                kwargs,
                approved=(tool_name in self._approved_tools),
            )

        return _call


class SandboxedCodeModeExecutor:
    """
    Executes model-generated async Python Code Mode scripts inside a restricted namespace:
    1. Deterministic AST DAG pre-pass: discovers all independent literal read-only `tools.*`
       calls in the script and fires them concurrently via asyncio before stepping through.
    2. In-process API omission: blocks `__import__`, `open`, `eval`, `exec`, `os`, `socket`.
    3. Every inner `tools.*` call passes through MCP2026BridgeGate (never bypassed).
    """

    def __init__(self, engine: SpeculativeDeliveryEngine):
        self.engine = engine

    def _prefire_independent_dag_reads(self, code: str) -> int:
        """
        Deterministic AST pass: finds independent pure read-only `tools.*` calls up to the
        first mutating call (write barrier) and launches them concurrently.
        """
        if not self.engine.policy.enable_dag_parallel:
            return 0
        try:
            tree = ast.parse(code)
        except SyntaxError:
            return 0

        launched = 0
        for stmt in tree.body:
            # Stop pre-firing at the first mutating tool call (strict read/write barrier)
            hit_write = False
            for node in ast.walk(stmt):
                if (
                    isinstance(node, ast.Call)
                    and isinstance(node.func, ast.Attribute)
                    and isinstance(node.func.value, ast.Name)
                    and node.func.value.id == "tools"
                ):
                    tname = node.func.attr
                    spec = self.engine.bridge.registry.get(tname)
                    if spec is None or not spec.pure_readonly or spec.requires_approval:
                        hit_write = True
                        break
                    if not node.args:
                        try:
                            kwargs = {kw.arg: ast.literal_eval(kw.value) for kw in node.keywords if kw.arg}
                            if self.engine.schedule_prefetch(tname, kwargs, source="DAG"):
                                launched += 1
                        except (ValueError, SyntaxError):
                            pass
            if hit_write:
                break
        return launched

    async def execute(
        self,
        code: str,
        approved_tools: Optional[set] = None,
        timeout_sec: float = 60.0,
    ) -> Any:
        # 1. Deterministic DAG parallel launch of independent pre-barrier reads
        self._prefire_independent_dag_reads(code)

        # 2. Wrap user script in an async function inside restricted builtins
        indented = "\n".join("    " + line for line in code.splitlines())
        wrapped = f"async def __codemode_main__(tools, asyncio):\n{indented}\n"

        # Static safety check: forbid dunder attribute escapes and import statements
        tree = ast.parse(wrapped)
        for node in ast.walk(tree):
            if isinstance(node, (ast.Import, ast.ImportFrom)):
                raise PermissionError("In-process confinement: imports are forbidden inside Code Mode")
            if isinstance(node, ast.Attribute) and node.attr.startswith("__"):
                raise PermissionError(f"In-process confinement: dunder access '{node.attr}' forbidden")

        ns: Dict[str, Any] = {"__builtins__": SAFE_BUILTINS}
        exec(compile(tree, "<codemode>", "exec"), ns, ns)  # noqa: S102
        coro = ns["__codemode_main__"](ToolsProxy(self.engine, approved_tools), asyncio)
        return await asyncio.wait_for(coro, timeout=timeout_sec)
