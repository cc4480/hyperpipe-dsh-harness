"""3-tier adaptive router and CPU-aware execution policy."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

HardwareProfile = Literal["local_cpu", "local_gpu", "remote_cloud"]
RouteMode = Literal["direct_tool_call", "tool_search_only", "code_mode"]


@dataclass(frozen=True)
class ExecutionPolicy:
    hardware: HardwareProfile = "local_cpu"
    spare_cpu_cores: int = 0
    enable_dag_parallel: bool = True         # Deterministic AST parallelization (always safe)
    enable_io_sptc: bool = True              # I/O-only streaming overlap (safe on local CPU)
    enable_paste_io: bool = True             # Locate -> Examine pre-reads (lightweight I/O)
    enable_paste_cpu_heavy: bool = False     # Edit -> Verify pytest/build (off on saturated local CPU)

    @classmethod
    def for_hardware(cls, hardware: HardwareProfile, spare_cpu_cores: int = 0) -> "ExecutionPolicy":
        if hardware == "remote_cloud":
            # Local CPU is idle during remote API decode -> full PASTE is free speedup
            return cls(
                hardware="remote_cloud",
                spare_cpu_cores=spare_cpu_cores,
                enable_dag_parallel=True,
                enable_io_sptc=True,
                enable_paste_io=True,
                enable_paste_cpu_heavy=True,
            )
        if hardware == "local_gpu":
            return cls(
                hardware="local_gpu",
                spare_cpu_cores=spare_cpu_cores,
                enable_dag_parallel=True,
                enable_io_sptc=True,
                enable_paste_io=True,
                enable_paste_cpu_heavy=(spare_cpu_cores >= 2),
            )
        # local_cpu: never steal CPU threads from llama.cpp/PyTorch decode with heavy pytest PASTE
        return cls(
            hardware="local_cpu",
            spare_cpu_cores=spare_cpu_cores,
            enable_dag_parallel=True,
            enable_io_sptc=True,
            enable_paste_io=True,
            enable_paste_cpu_heavy=(spare_cpu_cores >= 4),
        )


def route_request_mode(
    tool_count: int,
    estimated_items: int = 1,
    is_multi_step: bool = False,
) -> RouteMode:
    """
    3-Tier Adaptive Router anchored to the empirical 16-Tool Crossover:
    - <=16 tools & simple single lookup -> direct_tool_call (preserves 1.000 accuracy)
    - >16 tools & single lookup        -> tool_search_only (avoids schema bloat)
    - >16 tools, multi-step, or fan-out -> code_mode (3.7x-120x cheaper, 18x faster)
    """
    if tool_count <= 16 and estimated_items <= 3 and not is_multi_step:
        return "direct_tool_call"
    if tool_count > 16 and not is_multi_step and estimated_items <= 1:
        return "tool_search_only"
    return "code_mode"
