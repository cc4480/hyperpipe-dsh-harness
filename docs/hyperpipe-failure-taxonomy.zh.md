# HyperPipe 失败分类

[English](hyperpipe-failure-taxonomy.md) | 中文

HyperPipe-MCP3 v0.3 sidecar（[services/hyperpipe-mcp3](../services/hyperpipe-mcp3/)）的每一次拒绝都以固定错误码开头，格式为 `[E_<NAME>] <detail>`。宿主按方括号中的错误码分支处理；其后的说明只用于诊断，可能随版本变化。本页定义错误码集合、决定恢复方式的类别，以及每个错误码在 sidecar 中的产生位置。验证这些路径的验收门是 [scripts/hyperpipe_gates.py](../scripts/hyperpipe_gates.py)。

## 线上契约

- 错误码为 ASCII 大写字母，并以方括号包裹在消息开头，例如 `[E_NOOP_LOOP] 3 consecutive identical no-op edits blocked.`。
- 方括号中的错误码是机器契约；其后的内容只提供给操作者，不得作为解析依据。
- 未登记的错误码对该轮次是致命的：宿主必须停止并上报，而不是盲目重试。未知工具的拒绝行为为工具名确立了这一方向。
- 暂停不属于失败。`E_PAUSED_APPROVAL` 表示执行可在记录的序号处恢复；丢弃执行而不是恢复，会把一次暂停变成重复的模型工作。

## 分类与恢复

| 类别 | 是否可能已产生副作用 | 宿主动作 |
| --- | --- | --- |
| 拒绝 Refusal | 否：输入在任何写入之前即被拒绝 | 修正输入或重新读取状态；当错误码表明状态已变化时重试一次 |
| 中止 Abort | 是：该执行中更早的调用可能已生效 | 停止，对该执行执行补偿回滚，然后交由看门狗决定 |
| 暂停 Pause | 否：被门控的调用尚未运行 | 上报审批请求，并在记录的序号处恢复 |
| 警告 Warning | 否 | 继续执行，并在审计记录中登记较弱的保证 |

## 错误码

| 错误码 | 类别 | 已带错误码 | 来源 | 触发条件 | 恢复方式 |
| --- | --- | --- | --- | --- | --- |
| `E_STALE_ANCHOR` | 拒绝 | 是 | [hashline.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/hashline.py) | 锚点行的哈希已不匹配，或范围超出文件 | 通过 `search_hashline` 重新读取并用新锚点重试；第二次失败属于循环而非重试 |
| `E_INVALID_PATCH` | 拒绝 | 是 | [hashline.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/hashline.py) | 替换行带有 diff 或 hashline 前缀，或锚点不是 `LINE#HASH` | 以字面代码重建载荷，不得原样重发 |
| `E_NOOP_LOOP` | 中止 | 是 | [hashline.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/hashline.py) | 连续第三次编辑后文件字节完全相同 | 停止该轮次，回滚该执行，并交给看门狗处理 |
| `E_FILE_CHANGED` | 拒绝 | 是 | [hashline.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/hashline.py) | 锚点校验与原子重命名之间磁盘字节发生变化 | 重新读取文件并重新推导锚点后再写入 |
| `E_TIMEOUT` | 中止 | 否 | [sandbox_os.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/sandbox_os.py) | worker 超过 `timeout_sec`（默认 60 秒） | 杀掉 worker，回滚该执行，唤醒看门狗 |
| `E_WORKER_CRASH` | 中止 | 否 | [sandbox_os.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/sandbox_os.py) | worker 在返回 `done` 之前退出或关闭 NDJSON 通道 | 附带已捕获的 stderr，在新 worker 上重试一次，否则回滚 |
| `E_CONFINEMENT_FALLBACK` | 警告 | 否 | [sandbox_os.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/sandbox_os.py) | `bwrap` 不可用，执行器退化为 `subprocess_isolated` | 继续执行，记录较弱的隔离模式，绝不把该次运行表述为已隔离网络 |
| `E_TTL_EXPIRED` | 拒绝 | 否 | [bridge.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/bridge.py) | 目录条目超过其 `ttlMs` | 重新同步 `tools/list`，刷新该条目，重试一次 |
| `E_HANDLE_UNRESOLVED` | 拒绝 | 否 | [bridge.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/bridge.py) | `handle_id` 未知或已被淘汰 | 对该轮次致命；通过其所属工具重新获取超大结果 |
| `E_PAUSED_APPROVAL` | 暂停 | 否 | [bridge.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/bridge.py) | 未获审批即调用变更类工具 | 上报 SEP-2322 请求，并在记录的序号处恢复 |
| `E_UNKNOWN_TOOL` | 拒绝 | 否 | [bridge.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/bridge.py) | 工具名不在注册表中 | 失败关闭；绝不回退到 shell |
| `E_CONFINEMENT_VIOLATION` | 拒绝 | 否 | [sandbox_os.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/sandbox_os.py) | 脚本包含 import 或双下划线属性 | 移除该结构并重新做静态检查，然后开始新执行 |
| `E_REPLAY_MISMATCH` | 中止 | 否 | [replay.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/replay.py) | 重放的调用与该序号记录的 kind 或 name 不一致 | 中止重放；绝不把该分歧调用作为实时调用执行 |

“已带错误码”列区分已交付行为与本页定义：标为“是”的行其消息已以错误码开头；标为“否”的行以同样的失败到达宿主，但由 `RuntimeError`、`PermissionError`、`KeyError` 或 `asyncio.TimeoutError` 承载，消息中没有该错误码。追加错误码不改变失败抛出的时机，只改变宿主识别它的方式。

## 重试预算

- 重新推导状态后重试一次：`E_STALE_ANCHOR`、`E_FILE_CHANGED`、`E_TTL_EXPIRED`、`E_WORKER_CRASH`。
- 永不对同一载荷重试：`E_INVALID_PATCH`、`E_CONFINEMENT_VIOLATION`、`E_UNKNOWN_TOOL`、`E_NOOP_LOOP`。
- 新尝试之前必须先回滚：`E_TIMEOUT`、`E_NOOP_LOOP`、`E_REPLAY_MISMATCH`，以及第二次 `E_WORKER_CRASH`。
- 只恢复、不重试：`E_PAUSED_APPROVAL`。

## 错误码的校验位置

[scripts/hyperpipe_gates.py](../scripts/hyperpipe_gates.py) 度量这些路径所要保护的派发、回滚与恰好一次（exact-once）数值；sidecar 套件 `test_full_harness_v03.py` 则直接断言暂停/恢复与原子回滚行为。[.github/workflows/hyperpipe-gates.yml](../.github/workflows/hyperpipe-gates.yml) 在每次拉取请求上运行两者，并在任一步以非零状态退出时失败。
