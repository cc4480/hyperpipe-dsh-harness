# hyperpipe-mcp3（sidecar 服务）

[English](README.md) | 中文

HyperPipe-MCP3 v0.3 的 Python 部分，作为 DeepSeek Harness 单仓库的服务边界打包。它是上游 `hyperpipe-mcp3-v0.3.zip` sidecar，**原样 vendored**——本目录只负责打包、vendored 文件清单与 worker 入口，不拥有任何 sidecar 逻辑。

驱动该 worker 的 TypeScript 宿主位于 `packages/hyperpipe/sandbox`（`@deepseek-ai/dsh-hyperpipe-sandbox`）。两者是同一线协议的对等端：见下文“线协议”。

## 目录结构

```
services/hyperpipe-mcp3/
├── hyperpipe_mcp3/            vendored upstream package, byte-for-byte
│   ├── sandbox_os.py          Worker pool, two-layer confinement, _WORKER_CODE
│   ├── bridge.py              MCP 2026-07-28 gate (ttlMs, MRTR, handles)
│   ├── replay.py              Durable abort-and-replay cursor + rollback
│   ├── hashline.py            LINE#HASH editing
│   ├── speculator.py          sPTC + CPU-aware PASTE
│   ├── context_mgr.py         frozen prompt + epoch masking
│   ├── router.py              three-tier adaptive router
│   ├── dag_executor.py        deterministic AST DAG parallelizer
│   ├── llm_client.py          OpenAI SSE streaming client
│   └── harness.py             end-to-end composition
├── hyperpipe_worker.py        the NDJSON worker program (from _WORKER_CODE)
├── pyproject.toml             package boundary: name, version 0.3.0, zero deps
├── VERSION                    the pinned version (must equal pyproject)
├── upstream-manifest.json     upstream origin + per-file sha256 + worker sha256
├── scripts/
│   ├── verify_vendored.py     enforces the three boundary invariants
│   └── install.sh             --check | --venv DIR | --print-paths
└── tests/
    └── smoke_worker.py        real-worker proof of the §3.1 contract
```

## 线协议（blueprint §3.1）

在 `stdin` / `stdout` 上的 NDJSON，每行一个 JSON 对象。

| 方向 | 帧 |
| --- | --- |
| Worker → Host | `{"ready": true}` — 启动握手 |
| Host → Worker | `{"code": "<async python body>"}` — 代码启动 |
| Worker → Host | `{"kind": "tool", "name": "pc_search_files", "args": {"pattern": "eval("}}` |
| Host → Worker | `{"result": ...}` **或** `{"paused": {"seq": 2, "tool": "...", "arguments": {...}}}` **或** `{"error": "..."}` |
| Worker → Host | `{"done": true, "result": ...}` **或** `{"done": true, "error": "..."}` |

暂停在返回路径上*不是*单独的帧：worker 抛出 `RuntimeError(json.dumps({"__paused__": <payload>}))`，并报告为 `{"done": true, "error": "{\"__paused__\": {...}}"}`。宿主必须从错误文本中识别 `__paused__` 标记（Python harness 正是这样做的：`sandbox_os.py`），而不能把它当作失败。

代码体在第 1 层隔离下作为 `async def __codemode_main__(tools, asyncio)` 协程执行：仅 `SAFE_BUILTINS`，AST 禁止 `Import` / `ImportFrom`，禁用 `__dunder__` 属性。每次 `tools.*` 属性访问都会变成一帧 NDJSON 工具帧。

## 隔离

`detect_confinement_mode()` 在 Linux 且 `PATH` 上有 `bwrap` 时返回 `os_bwrap_unshare_net`，否则返回 `subprocess_isolated`。第 2 层 argv 为：

```
bwrap --unshare-net --ro-bind / / --dev /dev --proc /proc --tmpfs /tmp --die-with-parent \
      python3 -I -u hyperpipe_worker.py
```

否则使用纯 `python3 -I -u hyperpipe_worker.py`。子进程环境被裁剪为 `PATH`、`PYTHONNOUSERSITE=1`、`PYTHONDONTWRITEBYTECODE=1`。

## 安装与运行

```bash
# boundary check + real-worker contract proof (no network, ~1s)
services/hyperpipe-mcp3/scripts/install.sh --check

# optional isolated install (only needed to import from elsewhere)
services/hyperpipe-mcp3/scripts/install.sh --venv .venv-hyperpipe

# what packages/hyperpipe/sandbox should be configured with
services/hyperpipe-mcp3/scripts/install.sh --print-paths
```

`--print-paths` 输出 `HYPERPIPE_PYTHON`、`HYPERPIPE_WORKER` 与 `HYPERPIPE_SIDECAR_ROOT`。TS 宿主会从自身模块向仓库根向上查找并自动发现同样的文件，因此只有当服务被移动时才需要显式配置。

## 边界不变量

`scripts/verify_vendored.py` 在以下任一情况失败（退出码 1）：

1. **无逻辑漂移**——每个 `hyperpipe_mcp3/*.py` 的 sha256 与 `upstream-manifest.json` 一致。
2. **无新增文件**——`hyperpipe_mcp3/` 下新增了清单之外的 `*.py` 即为违规；扩展应放在同级模块，而不是 vendored 树内。
3. **单一 worker 程序**——`hyperpipe_worker.py` 与 `sandbox_os._WORKER_CODE` 逐字节一致（去掉前导换行）。Python harness 通过 `python -c` 启动该常量；TS 宿主启动该文件。若两者分歧，两个宿主会静默地说不同的协议。

## 重新 vendoring

绝不编辑 `hyperpipe_mcp3/`。接收新的上游投放时：

```bash
cp -r <upstream>/hyperpipe_mcp3/*.py services/hyperpipe-mcp3/hyperpipe_mcp3/
python3 - <<'PY'   # regenerate the manifest + worker + VERSION
import ast, hashlib, json, pathlib
...                # see git history of this file for the extraction snippet
PY
services/hyperpipe-mcp3/scripts/verify_vendored.py
```

然后同时提升 `VERSION`、`pyproject.toml` 与 `upstream-manifest.json`，并重新运行 `packages/hyperpipe/sandbox` 测试——那里也断言了 worker sha256。
