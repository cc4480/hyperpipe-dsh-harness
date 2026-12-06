"""HyperPipe-MCP3 v0.3: Hashline, frozen KV prefix, epoch masking, warm OS sandbox, and live MCP 2026-07-28."""

from .bridge import MAX_RETURN_CHARS, MCP2026BridgeGate, ToolSpec
from .context_mgr import (
    FROZEN_SYSTEM_PROMPT,
    EpochContextManager,
    quarantine_tool_output,
    sanitize_tool_description,
)
from .dag_executor import SandboxedCodeModeExecutor
from .harness import HarnessRunResult, HyperPipeHarness
from .hashline import HashlineEditor, format_hashline, line_hash, quick_static_diagnostics, search_hashline
from .llm_client import MCP2026HttpTransport, OpenAISSEClient, extract_code_block, lint_codemode_script
from .replay import DurableReplayManager, ExecutionState, ReplayPausedError
from .router import ExecutionPolicy, HardwareProfile, route_request_mode
from .sandbox_os import OSSandboxedExecutor, WarmWorkerPool, detect_confinement_mode
from .speculator import SpeculativeDeliveryEngine

__all__ = [
    "MAX_RETURN_CHARS",
    "MCP2026BridgeGate",
    "ToolSpec",
    "FROZEN_SYSTEM_PROMPT",
    "EpochContextManager",
    "quarantine_tool_output",
    "sanitize_tool_description",
    "SandboxedCodeModeExecutor",
    "HarnessRunResult",
    "HyperPipeHarness",
    "HashlineEditor",
    "format_hashline",
    "line_hash",
    "quick_static_diagnostics",
    "search_hashline",
    "MCP2026HttpTransport",
    "OpenAISSEClient",
    "extract_code_block",
    "lint_codemode_script",
    "DurableReplayManager",
    "ExecutionState",
    "ReplayPausedError",
    "ExecutionPolicy",
    "HardwareProfile",
    "route_request_mode",
    "OSSandboxedExecutor",
    "WarmWorkerPool",
    "detect_confinement_mode",
    "SpeculativeDeliveryEngine",
]
