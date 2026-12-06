"""CPU-aware sPTC streaming overlap and PASTE predictive pre-execution engine."""

from __future__ import annotations

import ast
import asyncio
import hashlib
import json
import time
from dataclasses import dataclass
from typing import Any, Dict, Optional

from .bridge import MCP2026BridgeGate
from .router import ExecutionPolicy

SPEC_CACHE_TTL_SEC = 30.0


@dataclass
class SpeculativeEntry:
    task: asyncio.Task[Any]
    created_at: float
    source: str  # "sPTC" | "PASTE" | "DAG"


class SpeculativeDeliveryEngine:
    """
    Deterministic-first tool delivery engine:
    - I/O-only sPTC: executes pure read-only `tools.*` calls already emitted on completed lines
      while the LLM continues streaming subsequent lines.
    - CPU-aware PASTE: triggers Locate->Examine pre-reads always (I/O-bound) and gates
      Edit->Verify (`pytest`/build) behind `policy.enable_paste_cpu_heavy` so local CPU
      inference threads are never starved.
    - Strict write barrier: mutating or approval-gated tools NEVER speculate and immediately
      invalidate all cached read futures.
    """

    def __init__(self, bridge: MCP2026BridgeGate, policy: ExecutionPolicy):
        self.bridge = bridge
        self.policy = policy
        self._cache: Dict[str, SpeculativeEntry] = {}
        self.stats: Dict[str, int] = {
            "sptc_hits": 0,
            "paste_hits": 0,
            "dag_hits": 0,
            "misses": 0,
            "blocked_writes": 0,
            "blocked_cpu_paste": 0,
            "invalidations": 0,
        }

    @staticmethod
    def _cache_key(tool_name: str, args: Dict[str, Any]) -> str:
        blob = json.dumps({"t": tool_name, "a": args}, sort_keys=True, default=str)
        return hashlib.sha256(blob.encode("utf-8")).hexdigest()

    def _evict_expired(self) -> None:
        now = time.monotonic()
        expired = [k for k, v in self._cache.items() if (now - v.created_at) > SPEC_CACHE_TTL_SEC]
        for k in expired:
            entry = self._cache.pop(k)
            if not entry.task.done():
                entry.task.cancel()

    def _is_pure_readonly(self, tool_name: str) -> bool:
        spec = self.bridge.registry.get(tool_name)
        return bool(spec and spec.pure_readonly and not spec.requires_approval)

    def schedule_prefetch(self, tool_name: str, args: Dict[str, Any], source: str) -> bool:
        self._evict_expired()
        spec = self.bridge.registry.get(tool_name)
        if not spec or not spec.pure_readonly or spec.requires_approval:
            self.stats["blocked_writes"] += 1
            return False
        if source == "PASTE" and spec.cpu_heavy and not self.policy.enable_paste_cpu_heavy:
            self.stats["blocked_cpu_paste"] += 1
            return False
        if source == "sPTC" and spec.cpu_heavy and self.policy.hardware == "local_cpu":
            self.stats["blocked_cpu_paste"] += 1
            return False

        key = self._cache_key(tool_name, args)
        if key in self._cache:
            return True
        task = asyncio.create_task(
            self.bridge.invoke(tool_name, args, audit_tag=f"codemode.{source.lower()}")
        )
        self._cache[key] = SpeculativeEntry(task=task, created_at=time.monotonic(), source=source)
        return True

    def on_stream_line(self, line: str) -> int:
        """sPTC hook: fires pure read-only literal `tools.<name>(...)` calls during streaming."""
        if not self.policy.enable_io_sptc:
            return 0
        stripped = line.strip()
        if not stripped or "tools." not in stripped:
            return 0
        # Strip leading `await ` so single-line statements parse cleanly with ast.parse
        parse_target = stripped.replace("await ", "")
        try:
            tree = ast.parse(parse_target)
        except SyntaxError:
            return 0

        scheduled = 0
        for node in ast.walk(tree):
            if not isinstance(node, ast.Call):
                continue
            if not (isinstance(node.func, ast.Attribute) and isinstance(node.func.value, ast.Name)):
                continue
            if node.func.value.id != "tools":
                continue
            if node.args:
                continue
            try:
                kwargs = {kw.arg: ast.literal_eval(kw.value) for kw in node.keywords if kw.arg}
            except (ValueError, SyntaxError):
                continue
            if self.schedule_prefetch(node.func.attr, kwargs, source="sPTC"):
                scheduled += 1
        return scheduled

    async def execute_tool(
        self,
        tool_name: str,
        args: Dict[str, Any],
        approved: bool = False,
    ) -> Any:
        self._evict_expired()
        key = self._cache_key(tool_name, args)
        entry = self._cache.pop(key, None)

        if entry is not None and self._is_pure_readonly(tool_name):
            result = await entry.task
            stat_key = f"{entry.source.lower()}_hits"
            if stat_key in self.stats:
                self.stats[stat_key] += 1
        else:
            self.stats["misses"] += 1
            if not self._is_pure_readonly(tool_name):
                self.invalidate_all()
            result = await self.bridge.invoke(tool_name, args, approved=approved)

        self._trigger_paste(tool_name, args, result)
        return result

    def _trigger_paste(self, tool_name: str, args: Dict[str, Any], result: Any) -> None:
        # Edit -> Verify (CPU-heavy: only runs if policy.enable_paste_cpu_heavy is True)
        if tool_name in {"pc_write_file", "apply_patch", "edit_file"}:
            if "run_tests" in self.bridge.registry and isinstance(result, dict) and result.get("ok"):
                self.schedule_prefetch(
                    "run_tests",
                    {"target": args.get("path", ""), "mode": "quick"},
                    source="PASTE",
                )

        # Locate -> Examine (lightweight I/O pre-reads of top 3 search hits)
        if self.policy.enable_paste_io and tool_name in {"pc_search_files", "grep"}:
            if isinstance(result, dict):
                for item in result.get("matches", [])[:3]:
                    fpath = item.get("path") if isinstance(item, dict) else None
                    if fpath and "pc_read_file" in self.bridge.registry:
                        self.schedule_prefetch("pc_read_file", {"path": fpath}, source="PASTE")

    def invalidate_all(self) -> None:
        if self._cache:
            self.stats["invalidations"] += 1
        for entry in self._cache.values():
            if not entry.task.done():
                entry.task.cancel()
        self._cache.clear()
