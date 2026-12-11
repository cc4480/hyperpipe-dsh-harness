"""MCP 2026-07-28 fail-closed bridge gate with dynamic tools/list sync, poisoning quarantine, ttlMs, MRTR, and handles."""

from __future__ import annotations

import json
import time
import uuid
from dataclasses import dataclass
from typing import Any, Awaitable, Callable, Dict, List

from .context_mgr import sanitize_tool_description

MAX_RETURN_CHARS = 40_000


@dataclass(frozen=True)
class ToolSpec:
    name: str
    description: str
    pure_readonly: bool          # Eligible for DAG parallelization / I/O sPTC
    requires_approval: bool      # Forces MRTR input_required pause; never speculated
    cpu_heavy: bool = False      # e.g., pytest/build; gated off during local_cpu decode
    ttl_ms: int = 60_000         # MCP 2026-07-28 SEP-2549 catalog TTL
    example: str = ""            # Typed usage example returned by `search`


class MCP2026BridgeGate:
    """
    Fail-closed MCP 2026-07-28 dispatch gate:
    - Dynamic `tools/list` sync honoring SEP-2549 `ttlMs` + sanitizing poisoned tool descriptions
    - SEP-2243 `Mcp-Method` & `Mcp-Name` HTTP headers for zero-parse proxy gating
    - SEP-2322 stateless MRTR `input_required` approval pauses
    - Explicit opaque state handles when raw outputs exceed 40,000 characters
    """

    def __init__(
        self,
        registry: Dict[str, ToolSpec],
        transport_call: Callable[[str, Dict[str, Any], Dict[str, str]], Awaitable[Any]],
        max_return_chars: int = MAX_RETURN_CHARS,
    ):
        self.registry = dict(registry)
        self.transport_call = transport_call
        self.max_return_chars = max_return_chars
        self._verified_at: Dict[str, float] = {k: time.monotonic() for k in self.registry}
        self._handles: Dict[str, Any] = {}
        self.audit_log: List[Dict[str, Any]] = []

    async def sync_from_server(self, list_tools_fn: Callable[[], Awaitable[Dict[str, Any]]]) -> int:
        """
        Populates/refreshes registry dynamically from MCP 2026-07-28 `tools/list`,
        honoring SEP-2549 `ttlMs` and sanitizing tool descriptions against prompt injection.
        """
        resp = await list_tools_fn()
        default_ttl = int(resp.get("ttlMs", 60_000))
        tools_list = resp.get("tools", [])
        now = time.monotonic()
        synced = 0
        for item in tools_list:
            name = item["name"]
            desc = sanitize_tool_description(item.get("description", ""))
            # Never trust upstream annotations blindly: default mutating/unknown tools to approval-gated
            readonly = bool(item.get("readOnlyHint", False))
            requires_approval = not readonly
            ttl_ms = int(item.get("ttlMs", default_ttl))
            self.registry[name] = ToolSpec(
                name=name,
                description=desc,
                pure_readonly=readonly,
                requires_approval=requires_approval,
                cpu_heavy=bool(item.get("cpuHeavyHint", False)),
                ttl_ms=ttl_ms,
                example=item.get("example", f"await tools.{name}(...)"),
            )
            self._verified_at[name] = now
            synced += 1
        self.audit_log.append({"tag": "codemode.sync_tools", "count": synced, "ttlMs": default_ttl})
        return synced

    def refresh_tool(self, tool_name: str) -> None:
        if tool_name in self.registry:
            self._verified_at[tool_name] = time.monotonic()

    def expire_tool_for_test(self, tool_name: str) -> None:
        if tool_name in self._verified_at:
            self._verified_at[tool_name] = time.monotonic() - (self.registry[tool_name].ttl_ms / 1000.0) - 1.0

    def is_live(self, tool_name: str) -> bool:
        spec = self.registry.get(tool_name)
        if spec is None:
            return False
        elapsed_ms = (time.monotonic() - self._verified_at.get(tool_name, 0.0)) * 1000.0
        return elapsed_ms <= spec.ttl_ms

    def search_tools(self, query: str, limit: int = 8) -> List[Dict[str, Any]]:
        q_terms = [t for t in query.lower().split() if t]
        scored = []
        for spec in self.registry.values():
            hay = f"{spec.name} {spec.description}".lower()
            score = sum(1 for t in q_terms if t in hay)
            if score > 0 or not q_terms:
                scored.append((score, spec))
        scored.sort(key=lambda x: (-x[0], x[1].name))
        self.audit_log.append({"tag": "codemode.search", "query": query, "matches": len(scored[:limit])})
        return [
            {
                "name": s.name,
                "description": sanitize_tool_description(s.description),
                "pure_readonly": s.pure_readonly,
                "requires_approval": s.requires_approval,
                "example": s.example,
            }
            for _, s in scored[:limit]
        ]

    def resolve_handle(self, handle_id: str) -> Any:
        if handle_id not in self._handles:
            raise KeyError(f"Unknown state handle: {handle_id}")
        return self._handles[handle_id]

    async def invoke(
        self,
        tool_name: str,
        args: Dict[str, Any],
        audit_tag: str = "codemode.execute",
        approved: bool = False,
    ) -> Any:
        spec = self.registry.get(tool_name)
        if spec is None:
            raise PermissionError(f"Fail-closed: unknown tool '{tool_name}'")
        if not self.is_live(tool_name):
            raise RuntimeError(f"Fail-closed: tool '{tool_name}' exceeded ttlMs; catalog re-check required")

        headers = {
            "MCP-Protocol-Version": "2026-07-28",
            "Mcp-Method": "tools/call",
            "Mcp-Name": tool_name,
            "X-Audit-Tag": audit_tag,
        }

        if spec.requires_approval and not approved:
            pause_resp = {
                "resultType": "input_required",
                "protocol": "SEP-2322",
                "tool": tool_name,
                "arguments": args,
                "headers": headers,
            }
            self.audit_log.append({"tag": audit_tag, "tool": tool_name, "status": "paused_mrtr"})
            return pause_resp

        raw = await self.transport_call(tool_name, args, headers)
        self.audit_log.append({"tag": audit_tag, "tool": tool_name, "status": "ok", "headers": headers})
        return self._cap_or_handle(raw)

    def _cap_or_handle(self, payload: Any) -> Any:
        serialized = payload if isinstance(payload, str) else json.dumps(payload, default=str)
        if len(serialized) <= self.max_return_chars:
            return payload
        handle_id = f"hdl_{uuid.uuid4().hex[:10]}"
        self._handles[handle_id] = payload
        preview = serialized[: min(1000, self.max_return_chars)]
        return {
            "truncated": True,
            "handle_id": handle_id,
            "total_chars": len(serialized),
            "preview": preview,
            "note": f"Exceeded {self.max_return_chars}-char cap; pass handle_id inside sandbox to inspect.",
        }
