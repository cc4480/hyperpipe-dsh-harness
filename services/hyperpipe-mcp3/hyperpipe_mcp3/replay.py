"""Durable abort-and-replay execution log for approval-gated Code Mode scripts."""

from __future__ import annotations

import uuid
from dataclasses import dataclass, field
from typing import Any, Callable, Dict, List, Optional, Tuple


class ReplayPausedError(Exception):
    """Raised when a Code Mode script hits an unapproved mutating tool call."""

    def __init__(self, execution_id: str, seq: int, tool_name: str, arguments: Dict[str, Any]):
        super().__init__(f"Execution {execution_id} paused at seq={seq} awaiting approval for '{tool_name}'")
        self.execution_id = execution_id
        self.seq = seq
        self.tool_name = tool_name
        self.arguments = arguments


@dataclass
class ReplayRecord:
    seq: int
    kind: str                  # "tool" | "step"
    name: str
    arguments: Dict[str, Any]
    result: Any
    revert_fn: Optional[Callable[[], Any]] = None


@dataclass
class ExecutionState:
    execution_id: str
    code: str
    status: str = "running"    # "running" | "paused" | "completed" | "rejected" | "rolled_back"
    records: List[ReplayRecord] = field(default_factory=list)
    approved_seqs: set = field(default_factory=set)
    paused_at: Optional[Dict[str, Any]] = None
    final_result: Any = None


class DurableReplayManager:
    """
    Implements sequential cursor abort-and-replay (modeled on Cloudflare CodemodeRuntime):
    - Pass 1 runs until an unapproved `requires_approval` tool is encountered, logs all
      prior calls, and pauses (`status='paused'`).
    - Host calls `approve(execution_id, seq)` and re-runs the script: all calls at index
      `< len(records)` return their logged result immediately without re-executing.
    - Host can call `rollback(execution_id)` to run compensating revert handlers in reverse order.
    """

    def __init__(self):
        self._executions: Dict[str, ExecutionState] = {}

    def start(self, code: str, execution_id: Optional[str] = None) -> ExecutionState:
        eid = execution_id or f"exec_{uuid.uuid4().hex[:10]}"
        state = ExecutionState(execution_id=eid, code=code)
        self._executions[eid] = state
        return state

    def get(self, execution_id: str) -> ExecutionState:
        if execution_id not in self._executions:
            raise KeyError(f"Unknown execution_id: {execution_id}")
        return self._executions[execution_id]

    def pending(self) -> List[Dict[str, Any]]:
        return [
            {"execution_id": st.execution_id, "paused_at": st.paused_at}
            for st in self._executions.values()
            if st.status == "paused"
        ]

    def approve(self, execution_id: str, seq: int) -> ExecutionState:
        st = self.get(execution_id)
        st.approved_seqs.add(seq)
        st.status = "running"
        st.paused_at = None
        return st

    def reject(self, execution_id: str, seq: int) -> ExecutionState:
        st = self.get(execution_id)
        st.status = "rejected"
        st.paused_at = {"seq": seq, "rejected": True}
        return st

    def rollback(self, execution_id: str) -> int:
        st = self.get(execution_id)
        reverted = 0
        for rec in reversed(st.records):
            if rec.revert_fn is not None:
                rec.revert_fn()
                reverted += 1
        st.status = "rolled_back"
        return reverted


class ReplayCursor:
    """Per-run sequential cursor attached to an ExecutionState."""

    def __init__(self, state: ExecutionState):
        self.state = state
        self.index = 0

    def next_seq(self) -> int:
        seq = self.index
        self.index += 1
        return seq

    def try_replay(self, seq: int, kind: str, name: str) -> Tuple[bool, Any]:
        if seq < len(self.state.records):
            rec = self.state.records[seq]
            if rec.kind != kind or rec.name != name:
                raise RuntimeError(
                    f"Replay cursor mismatch at seq={seq}: expected {rec.kind}:{rec.name}, "
                    f"got {kind}:{name} (do not run concurrent calls across pausable gates)"
                )
            return True, rec.result
        return False, None

    def record(
        self,
        seq: int,
        kind: str,
        name: str,
        arguments: Dict[str, Any],
        result: Any,
        revert_fn: Optional[Callable[[], Any]] = None,
    ) -> None:
        assert seq == len(self.state.records), f"Out-of-order replay record {seq} != {len(self.state.records)}"
        self.state.records.append(
            ReplayRecord(seq=seq, kind=kind, name=name, arguments=arguments, result=result, revert_fn=revert_fn)
        )
