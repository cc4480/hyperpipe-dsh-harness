"""Complete HyperPipe-MCP3 v0.3 harness with frozen KV prefix, epoch masking, warm sandbox pool, and rollback."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Callable, Dict, Optional

from .bridge import MCP2026BridgeGate
from .context_mgr import EpochContextManager
from .llm_client import OpenAISSEClient, extract_code_block, lint_codemode_script
from .replay import DurableReplayManager
from .router import ExecutionPolicy, route_request_mode
from .sandbox_os import OSSandboxedExecutor
from .speculator import SpeculativeDeliveryEngine


@dataclass
class HarnessRunResult:
    status: str                  # "completed" | "paused" | "failed"
    output: Any
    turns: int
    syntax_repairs: int
    confinement_mode: str
    dispatch_ms: float
    warm_sandbox_hits: int
    system_prefix_sha: str
    execution_id: Optional[str]
    paused_at: Optional[Dict[str, Any]]
    stats: Dict[str, int]


class HyperPipeHarness:
    """
    HyperPipe-MCP3 v0.3 end-to-end coding agent harness:
    - Byte-identical frozen system prompt (100% KV prefix stability across turns)
    - Epoch-based Observation Masking + untrusted tool output quarantine
    - Live OpenAI SSE streaming -> I/O-only sPTC + CPU-aware PASTE
    - Pre-execution static AST linter with 1-turn auto-repair
    - Pre-warmed Layer-2 OS sandbox (`bwrap --unshare-net` / isolated subprocess)
    - Durable abort-and-replay with exact-once execution and compensating rollback
    """

    def __init__(
        self,
        llm: OpenAISSEClient,
        bridge: MCP2026BridgeGate,
        policy: ExecutionPolicy,
        replay_manager: Optional[DurableReplayManager] = None,
        pool_size: int = 2,
        revert_factory: Optional[Callable[[str, Dict[str, Any]], Optional[Callable[[], Any]]]] = None,
    ):
        self.llm = llm
        self.bridge = bridge
        self.policy = policy
        self.engine = SpeculativeDeliveryEngine(bridge, policy)
        self.replay = replay_manager or DurableReplayManager()
        self.sandbox = OSSandboxedExecutor(self.engine, self.replay, pool_size=pool_size)
        self.context = EpochContextManager()
        self.revert_factory = revert_factory

    async def prewarm(self) -> None:
        await self.sandbox.pool.prewarm()

    async def shutdown(self) -> None:
        await self.sandbox.pool.shutdown()

    async def _stream_with_sptc(self) -> str:
        full_text = []
        line_buf = ""
        in_code = False

        async for delta in self.llm.stream_chat(self.context.export_messages()):
            full_text.append(delta)
            line_buf += delta
            while "\n" in line_buf:
                line, line_buf = line_buf.split("\n", 1)
                stripped = line.strip()
                if stripped.startswith("```"):
                    in_code = not in_code
                    continue
                if in_code:
                    self.engine.on_stream_line(line)

        return "".join(full_text)

    async def run_task(
        self,
        user_prompt: str,
        max_repair_turns: int = 2,
        estimated_items: int = 10,
        is_multi_step: bool = True,
    ) -> HarnessRunResult:
        # Dynamic routing hint goes strictly at the tail (never mutating system prompt!)
        route = route_request_mode(len(self.bridge.registry), estimated_items, is_multi_step)
        self.context.add_user(f"[route={route}] {user_prompt}")

        turns = 0
        syntax_repairs = 0
        known_tools = set(self.bridge.registry.keys())

        while turns <= max_repair_turns:
            turns += 1
            raw_reply = await self._stream_with_sptc()
            self.context.add_assistant(raw_reply)
            code = extract_code_block(raw_reply)
            if not code:
                return HarnessRunResult(
                    status="completed",
                    output=raw_reply,
                    turns=turns,
                    syntax_repairs=syntax_repairs,
                    confinement_mode=self.sandbox.confinement_mode,
                    dispatch_ms=self.sandbox.last_dispatch_ms,
                    warm_sandbox_hits=self.sandbox.warm_hits,
                    system_prefix_sha=self.context.system_prompt_sha,
                    execution_id=None,
                    paused_at=None,
                    stats=dict(self.engine.stats),
                )

            lint_errors = lint_codemode_script(code, known_tools)
            if lint_errors:
                syntax_repairs += 1
                self.context.add_observation(
                    "Static lint errors—return ONLY the corrected ```python block:\n- "
                    + "\n- ".join(lint_errors)
                )
                continue

            state = await self.sandbox.execute_durable(code, revert_factory=self.revert_factory)
            return HarnessRunResult(
                status=state.status,
                output=state.final_result,
                turns=turns,
                syntax_repairs=syntax_repairs,
                confinement_mode=self.sandbox.confinement_mode,
                dispatch_ms=self.sandbox.last_dispatch_ms,
                warm_sandbox_hits=self.sandbox.warm_hits,
                system_prefix_sha=self.context.system_prompt_sha,
                execution_id=state.execution_id,
                paused_at=state.paused_at,
                stats=dict(self.engine.stats),
            )

        return HarnessRunResult(
            status="failed",
            output="Exceeded max syntax repair turns",
            turns=turns,
            syntax_repairs=syntax_repairs,
            confinement_mode=self.sandbox.confinement_mode,
            dispatch_ms=self.sandbox.last_dispatch_ms,
            warm_sandbox_hits=self.sandbox.warm_hits,
            system_prefix_sha=self.context.system_prompt_sha,
            execution_id=None,
            paused_at=None,
            stats=dict(self.engine.stats),
        )

    async def approve_and_resume(self, execution_id: str, seq: int) -> HarnessRunResult:
        self.replay.approve(execution_id, seq)
        state = await self.sandbox.execute_durable(
            code="", execution_id=execution_id, revert_factory=self.revert_factory
        )
        return HarnessRunResult(
            status=state.status,
            output=state.final_result,
            turns=0,
            syntax_repairs=0,
            confinement_mode=self.sandbox.confinement_mode,
            dispatch_ms=self.sandbox.last_dispatch_ms,
            warm_sandbox_hits=self.sandbox.warm_hits,
            system_prefix_sha=self.context.system_prompt_sha,
            execution_id=state.execution_id,
            paused_at=state.paused_at,
            stats=dict(self.engine.stats),
        )

    def rollback_execution(self, execution_id: str) -> int:
        return self.replay.rollback(execution_id)
