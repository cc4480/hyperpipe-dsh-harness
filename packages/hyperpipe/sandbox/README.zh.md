---
description: "HyperPipe-MCP3 v0.3 的 OS 隔离 Code Mode worker 宿主端：预热的受限 Python worker 池，通过 sidecar 的 NDJSON 协议通信，供挂载或调优 Code Mode 执行的用户与维护者阅读。"
kind: "package-reference"
---

# @deepseek-ai/dsh-hyperpipe-sandbox

[English](README.md) | 中文

## 概述

`dsh-hyperpipe-sandbox` 注册 `ctx.hyperpipeSandbox`：一个预热的受限 Python worker 池，对宿主注入的 `tools.*` 函数执行异步 Python 代码体，并返回分类结果、暂停点或失败。宿主使用随仓库 vendored 的 [`services/hyperpipe-mcp3`](../../../services/hyperpipe-mcp3/README.zh.md) sidecar 的 NDJSON 协议，检测 `bwrap` 网络命名空间隔离，并杀死并替换错过截止时间的 worker。本包从不重新实现 sidecar——它锁定其版本，并通过 `verify_vendored.py` 强制边界。当 Code Mode 分派应当只花一次队列弹出而不是一次受限 fork 时选择它。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [延伸阅读](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与后续工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

-----

<a id="use-this-package"></a>
## 使用本包

HyperPipe-MCP3 v0.3 的 OS 隔离 Code Mode worker 宿主端（blueprint `§2` row 4，协议规范 `§3.1`）。它注册 `ctx.hyperpipeSandbox`：一个**预热的受限 Python worker 池**，对注入的 `tools.*` 函数执行异步 Python 代码体，并返回结果、暂停点或分类失败。Python 侧是位于 [`services/hyperpipe-mcp3`](../../../services/hyperpipe-mcp3/README.zh.md) 的 vendored sidecar；本包从不重新实现它——只使用其线协议并锁定其版本。

```
            ┌────────────────────────── dsh (Node, this package) ──────────────────────────┐
script ───▶ │ execute({ code, invoke })  →  WarmWorkerPool.acquire()  (queue pop, ~4 µs)    │
            │        │                              │                                      │
            │        │  {"code": "..."}\n          │  {"kind":"tool","name":...,"args":...}│
            │        ▼                              ▲                                      │
            │   bwrap --unshare-net python3 -I -u hyperpipe_worker.py   (single-shot)       │
            │        │                              │                                      │
            │        └── {"done":true,"result":...} ┘   {"result":...} / {"error":...}      │
            └───────────────────────────────────────────────────────────────────────────────┘
```

### 用法

```ts ignore-check
import HyperPipeSandbox from '@deepseek-ai/dsh-hyperpipe-sandbox'

await ctx.plugin(HyperPipeSandbox, { poolSize: 2, timeoutMs: 60_000 })
await ctx.hyperpipeSandbox.prewarm()

const result = await ctx.hyperpipeSandbox.execute({
  code: 'hits = await tools.search(query="retry budget")\nreturn hits[0]["uri"]\n',
  invoke: async (call, seq) => ({ status: 'result', value: await mcp.call(call.name, call.args) }),
})

switch (result.status) {
  case 'completed': return result.result
  case 'paused': return approvalGate(result.pausedAt)   // { seq, tool, arguments }
  case 'timeout': return escalateWatchdog(result.error)
  case 'failed': return { error: result.error }
}
```

`invoke` 对每次内部调用回答 `{ status: 'result', value }`、`{ status: 'paused', arguments }`（用于需审批的工具）或 `{ status: 'error', message }`（作为脚本异常抛出）。

### 配置

| 字段 | 默认值 | 含义 |
| --- | --- | --- |
| `pythonPath` | `python3` | 隔离前缀内使用的解释器 |
| `workerPath` | vendored `hyperpipe_worker.py` | worker 程序（锁定到 sidecar） |
| `poolSize` | `2` | 预热的空闲 worker 数，校验范围 2–4 |
| `timeoutMs` | `60000` | 每次执行的截止时间；超时杀死并替换 worker |
| `cwd` | sidecar 目录 | worker 工作目录 |
| `confinement` | `auto` | `auto` \| `bwrap` \| `subprocess` |
| `readyTimeoutMs` | `15000` | 单次 `{"ready": true}` 握手的截止时间 |

`status()` 报告检测到的 `mode`、解析出的 `bwrapPath`、`pythonPath`/`workerPath`、`poolSize`，以及池计数器：`dispatches`、`warmDispatches`、`coldDispatches`、`lastDispatchMs`、`maxWarmDispatchMs`、`dispatchSamplesMs`、`timeouts`、`restarts`、`idle`、`warm`。

### 线协议（blueprint §3.1）

Worker → 宿主，`stdout` 上每行一个 JSON 对象：

```json
{"ready": true}
{"kind": "tool", "name": "pc_search_files", "args": {"pattern": "eval("}}
{"done": true, "result": 42}
{"done": true, "error": "ImportError: imports forbidden"}
```

宿主 → worker，`stdin` 上每行一个 JSON 对象：

```json
{"code": "return await tools.echo(text='hi')\n"}
{"result": "HI"}
{"error": "MCP gate refused tools.explode"}
{"paused": {"seq": 0, "tool": "pc_edit_hashline", "arguments": {"path": "a.ts"}}}
```

**暂停不是单独的帧。** worker 抛出 `RuntimeError(json.dumps({"__paused__": payload}))`，最终表现为 `{"done": true, "error": "{\"__paused__\": ...}"}`；宿主从错误文本中识别 `"__paused__"` 标记并还原成 `{ seq, tool, arguments }`。序号每次执行从 0 开始，与 sidecar 的 `ReplayCursor` 一致。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现内部细节——点击展开</summary>

### 它做什么

| Blueprint 要求 | 位置 |
| --- | --- |
| 精确的 NDJSON 双工协议 | `src/protocol.ts` |
| ready 握手、代码启动、内部工具调用、result/paused/error 回复、done | `src/execute.ts` |
| 2–4 个预热空闲 worker，分派到预热 worker，重启死亡 worker | `src/pool.ts` |
| 超时杀死*并替换* worker 的每执行截止时间 | `src/pool.ts` + `src/execute.ts` |
| 隔离检测（`os_bwrap_unshare_net` 否则 subprocess） | `src/confinement.ts` |
| 往返证明、暂停证明、超时证明、延迟数字 | `tests/` |

### 延迟

预热分派只是一次队列弹出，别无其他——在本机真实 `bwrap`+CPython worker 上测得：

```
warm dispatch median = 0.004 ms, worst = 0.005 ms (6 dispatches)
```

对比冷启动受限 fork 的约 25–46 ms。这个差距正是 worker 池的意义：脚本第一行从不需要等待沙箱启动。`tests/sandbox.spec.ts` 中的断言以约 400 倍余量守住 blueprint 的 `< 2.0 ms` 门槛。

### 失败语义

| 情况 | 结果 | worker |
| --- | --- | --- |
| 脚本返回 | `completed` | 终止，补充池 |
| 脚本抛错 | `failed` | 终止，补充池 |
| 需审批工具 | `paused` | 终止，补充池 |
| 超过截止时间 | `timeout` | **杀死**，补充池 |
| 执行中 worker 死亡 | `failed` | 终止，补充池 |
| 空闲时 worker 死亡 | — | 下次获取时跳过（`restarts++`），补充池 |
| worker 从不握手 | `prewarm` 经 `onError` 报告；`execute` 抛错 | 杀死 |

worker 按设计是单次执行的（vendored 程序执行一个代码体后退出，与 `OSSandboxedExecutor.execute_durable` 完全相同），因此不存在热进程复用风险，脚本之间也没有状态泄漏。

### 隔离

**第 1 层**在 worker 内部：`python3 -I -u`、裁剪后的环境（仅 `PATH`、`PYTHONNOUSERSITE=1`、`PYTHONDONTWRITEBYTECODE=1`）、AST 拒绝 `Import`/`ImportFrom` 与 `__dunder__` 名称，以及内置函数白名单。

**第 2 层**是宿主前缀，只要 `bwrap` 可执行就会使用：

```
bwrap --unshare-net --ro-bind / / --dev /dev --proc /proc --tmpfs /tmp --die-with-parent \
      python3 -I -u hyperpipe_worker.py
```

`detectConfinementMode()` 在 Linux 且 `PATH` 上有 `bwrap` 时解析为 `os_bwrap_unshare_net`，其他地方解析为 `subprocess_isolated`。`tests/sandbox.spec.ts` 证明网络命名空间是真实的：在前缀内部，`/proc/net/dev` 只列出 `lo`。

### 测试

```bash
node ./node_modules/vitest/vitest.mjs run packages/hyperpipe/sandbox/tests
node ./node_modules/typescript/bin/tsc -p packages/hyperpipe/sandbox/tsconfig.typecheck.json
```

44 个用例，全部通过**真实** `bwrap` 启动**真实** worker：

- `tests/protocol.spec.ts` — 帧编解码、暂停检测、隔离检测、argv、环境裁剪、sidecar 解析。不启进程。
- `tests/pool.spec.ts` — 基于伪传输的池机制：宽度、预热分派、单次退役、死亡空闲 worker 替换、握手失败与超时、关闭、并发获取。
- `tests/sandbox.spec.ts` — 真实场景：ready 握手、多调用往返、paused 回复、宿主工具错误、超时杀死并替换、死亡 worker 丢弃、预热分派延迟，以及 `/proc/net/dev` 探测。

`tsconfig.typecheck.json` 以 `noEmit` 对依赖的已构建声明检查 `src`、`tests` 与 `tsdown.config.ts`；包本身由仓库的 `tsc -p tsconfig.json` + `tsdown` 流水线构建。

### 边界

本包只读地消费 sidecar。其 worker 程序是 `hyperpipe_mcp3/sandbox_os.py::_WORKER_CODE` 的字节，`services/hyperpipe-mcp3/scripts/verify_vendored.py` 强制 vendored 树仍与上游一致。重新 vendoring 请遵循该服务的 README。

</details>

-----

<a id="further-exploration"></a>
## 延伸阅读

- [HyperPipe 子系统](../../../docs/subsystems/hyperpipe.zh.md)——`ctx.hyperpipeSandbox` 与其他 HyperPipe 扩展的生成 Cordis 接口面。
- [hyperpipe-mcp3 sidecar 服务](../../../services/hyperpipe-mcp3/README.zh.md)——vendored Python 部分、其 NDJSON worker 程序与边界不变量。
- [HyperPipe 失败分类](../../../docs/hyperpipe-failure-taxonomy.zh.md)——宿主分类的拒绝、中止与暂停码。

-----

<a id="model-experience"></a>
## 模型体验

### Code Mode 执行结果

#### 模型看到什么

本包自身不注册任何工具、提示词段或会话事件。暴露 Code Mode 的宿主通过 `ctx.hyperpipeSandbox.execute({ code, invoke })` 发送一段 Python 代码体，并收到一个 `ExecutionResult`，其 `status` 为 `completed`、`paused`、`timeout` 或 `failed`；宿主把该结果作为所属工具的结果返回给模型。`paused` 结果携带等待审批的内部调用的 `{ seq, tool, arguments }`，在宿主于该序号恢复之前不会再运行任何代码。

#### Token 影响

本包自身不增加任何 token；脚本代码体及其返回结果遵循宿主工具的 schema，仅通过该工具的调用与结果到达模型。

#### KV Cache 影响

不添加任何提示词文本或工具定义，因此本包不改变请求前缀；暴露 Code Mode 结果的宿主工具会像其他工具结果一样把它们追加到历史。

### 暂停审批点

#### 模型看到什么

当 `invoke` 回调回答 `{ status: 'paused', arguments }` 时，worker 抛出一个携带 `__paused__` 标记的 `RuntimeError`，宿主的返回值是 `paused` 的 `ExecutionResult`，而不是把它当作失败。只有当所属工具报告待审批请求时模型才会看到暂停；sidecar 不会执行该代码体中之后的任何调用。

#### Token 影响

暂停的分派本身不产生工具结果文本，因此在所属工具渲染审批请求或恢复结果之前不增加任何 token。

#### KV Cache 影响

请求前缀不追加任何内容，因此暂停不会使已缓存的 KV 条目失效；稍后的恢复结果会正常追加。

## 已知限制与后续工作

<a id="known-limitations-and-deferred-work"></a>

- **没有 `bwrap` 时隔离变弱**——`PATH` 上没有可执行的 `bwrap` 时，`detectConfinementMode()` 解析为 `subprocess_isolated`：第 1 层限制仍然生效，但网络命名空间不会被 unshare。
- **worker 按设计是单次执行的**——vendored 程序执行一个代码体后退出，因此每次分派都要付出一次进程握手，且 Python 状态不会跨执行保留。
- **池宽度只接受 2 到 4**——超出该范围的 `poolSize` 会在配置校验时失败。
- **从不握手的 worker 会使分派失败**——`prewarm` 通过 `onError` 报告，`execute` 在 `readyTimeoutMs`（默认 `15000`）后抛错。

-----

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

本机运行 Node 20.19，而仓库要求 Node ≥ 22.9。subprocess 提供方的 Linux managed-range 运行器从 `node:util` 导入 `getSystemErrorMessage`，在 Node 20 上无法加载，因此 `tests/support.ts` 在 Node 低于 22 时把提供方放到自己的普通 spawn 回退分支（`runtime.internals.platform`）。Worker、`bwrap` 与 NDJSON 流量保持不变；只跳过提供方的 systemd-scope 包装。在 Node ≥ 24 的运行时上该适配不会生效。

```sh
PATH=/home/celos/.nvm/versions/node/v24.22.3/bin:$PATH ./node_modules/.bin/vitest run packages/hyperpipe/sandbox/tests
PATH=/home/celos/.nvm/versions/node/v24.22.3/bin:$PATH ./node_modules/.bin/tsc -p packages/hyperpipe/sandbox/tsconfig.typecheck.json
```

</details>
