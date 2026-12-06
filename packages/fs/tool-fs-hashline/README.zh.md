---
description: "基于 `ctx.fs` 的 LINE#HASH 读取、搜索与编辑工具：供为 agent（智能体）组合锚点式文件编辑能力的用户与维护者使用。"
kind: "package-reference"
---

# @deepseek-ai/dsh-tool-fs-hashline

[English](README.md) | 中文

## 概述

`dsh-tool-fs-hashline` 基于 `ctx.fs` 提供四个面向模型的工具：`pc_read_file` 返回以 `LINE#HASH: ` 为前缀的文件行，`pc_search_files` 运行随包分发的 ripgrep 并为每个匹配返回同样的锚点，`pc_edit_hashline` 按这些锚点定位并编辑行。哈希取 4 字节 BLAKE2b 摘要的两个字符，与 HyperPipe-MCP3 v0.3 逐字节兼容。锚点与文件不再匹配的编辑会被拒绝，因此模型只编辑它已看到的行，并且无需另行读取即可直接编辑搜索结果。每次有变化的编辑都会返回 `revertId`，`pc_revert_hashline` 从最新一次编辑开始恢复精确的编辑前字节。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [进一步探索](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与延期工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

-----

<a id="use-this-package"></a>
## 使用本包

这是一个面向自定义组合的非实验性独立插件，不作为可选 bundle 出现在插件页面中。

### 最小组合

一个文件系统后端、一个供搜索与语法检查使用的子进程运行时，然后是工具本身。

```yaml
- name: '@deepseek-ai/dsh-fs-local'
- name: '@deepseek-ai/dsh-subprocess-local'
- name: '@deepseek-ai/dsh-tool-fs-hashline'
```

### 配置

| 键 | 默认值 | 含义 |
|---|---|---|
| `hashLen` | `2` | 锚点哈希字符数，1 到 8 |
| `maxOutputChars` | `16000` | `pc_read_file` 按整行截断前返回的渲染字符数 |
| `diagnosticsTimeoutMs` | `2000` | 编辑后语法检查的时间预算；超时的检查不报告任何内容 |
| `maxNoopEdits` | `3` | 对同一文件连续多少次相同的无变化编辑会以 `[E_NOOP_LOOP]` 失败 |
| `previewChars` | `1500` | 编辑后返回的带锚点预览字符数 |
| `snapshotBudgetBytes` | `16777216` | 总共保留的编辑前字节数；超出后淘汰最旧的快照 |
| `maxSnapshots` | `128` | 保留的编辑快照数；超出后淘汰最旧的快照 |

### 工具

- **`pc_read_file`** `{ path, offset?, limit? }` 返回 `{ path, totalLines, offset, lines: [{ line, anchor, text }], truncated }`。被截断的读取会给出继续读取的 offset。
- **`pc_search_files`** `{ pattern, path?, include? }` 接受原生 `grep` 的参数，返回 `{ matches: [{ path, line, anchor, text }], truncated }`，路径相对于工作目录。锚点对完整行求哈希，因此即使 `text` 是截短的预览，它也与读取得到的锚点相同；非有效 UTF-8 的行 `anchor` 为 `null`。
- **`pc_edit_hashline`** `{ path, edits: [{ op?, pos, end_pos?, lines? }] }` 执行 `replace`（默认）、`insert_after` 或 `delete`，返回 `{ path, changed, diagnostics, revertId, snapshotId, preview }`。`revertId`（与 `snapshotId` 相同）是交给 `pc_revert_hashline` 的句柄；无变化编辑或快照本身超过 `snapshotBudgetBytes` 时为 `null`。所有编辑在应用前都先对照原始内容校验，并自底向上应用，使原始行号保持有效。每行保留自己的换行符，因此 CRLF、LF 与混合换行的文件都保持原样；新行沿用其替换或跟随的那一行的换行符，缺失的末尾换行仍保持缺失。超过 `maxOutputChars` 的行仍会由 `pc_read_file` 返回，其文本被截断并标记为 `(line truncated)`，而锚点仍对整行求哈希。
- **`pc_revert_hashline`** `{ edit_ids: [...] }` 按编辑应用的顺序接收 `revertId`，返回 `{ restored, unchanged, paths }`。它从最新一次编辑开始回退，以原子方式恢复每个文件精确的编辑前字节；字节已就位的 id 会出现在 `unchanged` 中且不被改写，因此可以安全重试。未知 id 会在写入任何内容前被拒绝。

路径可以是绝对路径，也可以相对于工作目录。

### 失败与恢复

错误消息以模型可据以行动的标记开头：

- `[E_STALE_ANCHOR]` — 某行已变化或范围越界；重新读取后重试。不会写入任何内容。
- `[E_INVALID_PATCH]` — 锚点格式错误、未知的 `op`、编辑范围重叠，或替换行带有 diff 标记或 `LINE#HASH: ` 前缀。`# TODO: fix` 之类的注释行会被接受。
- `[E_FILE_CHANGED]` — 文件在读取与写入之间发生变化，由带版本保护的写入检测；重新读取后重试。
- `[E_NOOP_LOOP]` — 对同一文件连续 `maxNoopEdits` 次编辑均无变化；发生一次有变化的编辑后计数清零。

编辑经过 `fs/edit-intent` 瀑布与所挂载的沙箱策略，因此观察守卫与沙箱拒绝的作用方式与原生编辑工具相同。`.py` 内容通过 `python3 -I` 做语法检查，`.json` 在进程内检查；诊断结果随同一次结果返回，无法运行的检查不报告任何内容，而不会使编辑失败。每次有变化的编辑都会在受保护写入之前把编辑前字节捕获到 `ctx.hashlineSnapshots`；写入失败会丢弃该捕获，因此失败的编辑不会留下可回退的快照。该存储最多保留 `snapshotBudgetBytes` 字节与 `maxSnapshots` 条快照，超出任一上限即淘汰最旧的快照。`revert(revertId, signal)` 恢复精确的编辑前字节，若文件在编辑后又被修改则以 `[E_FILE_CHANGED]` 拒绝；`rollbackMany(editIds, signal)` 从最新一次编辑开始回退一串编辑。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现内部细节 — 点击展开</summary>

本节解释这些工具背后的设计决策，并指向实现它们的代码；可观察行为已在[使用本包](#use-this-package)中完整说明。

### 设计理念

编辑规划是作用于文本的纯函数，因此每条校验规则都无需文件系统即可测试。工具在其外层加入 I/O：相对 agent 工作目录的路径解析、带版本保护的 `ctx.fs.writeText`，以及 `dsh-tool-fs-search` 导出的原生搜索辅助函数。行按 `\n` 切分，与 ripgrep 的行号一致，因此读取锚点与搜索锚点相互吻合。

### 源码地图

| 文件 | 作用 |
|---|---|
| [`src/index.ts`](src/index.ts) | 插件入口：配置与注册 |
| [`src/hash.ts`](src/hash.ts) | 锚点哈希、行切分与拼接、锚点解析、`HashlineError` |
| [`src/edit.ts`](src/edit.ts) | 纯编辑校验与自底向上应用 |
| [`src/paths.ts`](src/paths.ts) | 路径解析与普通文件检查 |
| [`src/read.ts`](src/read.ts) | `pc_read_file` |
| [`src/search.ts`](src/search.ts) | `pc_search_files` |
| [`src/edit-tool.ts`](src/edit-tool.ts) | `pc_edit_hashline`：受保护写入、无变化守卫、编辑前快照、诊断 |
| [`src/revert-tool.ts`](src/revert-tool.ts) | `pc_revert_hashline` |
| [`src/diagnostics.ts`](src/diagnostics.ts) | 按后缀的语法检查 |
| [`src/snapshots.ts`](src/snapshots.ts) | `ctx.hashlineSnapshots`：字节快照、幂等 `revert`、逆序 `rollbackMany` |

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

当包级契约不足以回答问题时，请阅读以下页面。

- [文件系统子系统](../../../docs/subsystems/filesystem.zh.md) — provider 契约、策略事件与错误分类。
- [dsh-fs](../fs/README.zh.md) — 这些工具所使用的 `ctx.fs` 契约。
- [tool-fs-search](../tool-fs-search/README.zh.md) — 原生搜索工具，`pc_search_files` 复用其辅助函数。
- [生成的工具目录](../../../docs/tool-catalog.zh.md#deepseek-aidsh-tool-fs-hashline) — 本包注册的完整 schema。

-----

<a id="model-experience"></a>
## 模型体验

### 工具 schema

#### 模型看到的内容

生成的 [`pc_read_file`、`pc_search_files` 与 `pc_edit_hashline` schema](../../../docs/tool-catalog.zh.md#deepseek-aidsh-tool-fs-hashline)。插件不提供独立的系统提示词片段。

#### Token 影响

三个工具可见时产生固定的 schema 开销。

#### KV Cache 影响

在配置与 schema 不变时前缀保持稳定。

### 工具结果

#### 模型看到的内容

读取返回带锚点的行，搜索返回按文件分组的带锚点匹配，编辑返回一行状态、可能的语法诊断，以及新内容的带锚点预览。

#### Token 影响

取决于数据：读取受 `maxOutputChars` 限制，搜索受原生匹配上限限制，编辑预览受 `previewChars` 限制。与纯行号相比，锚点每行约多四个字符；直接从搜索结果编辑可省去一次读取。

#### KV Cache 影响

只追加的工具结果跟随在可复用的请求前缀之后。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>

这些限制说明了哈希行工具在何时不适用或需要特别的运维注意。

- **两字符锚点只有与行号结合才能定位一行** — 若读取时的行与之后同一行号上的另一行发生哈希碰撞，过期的编辑会被放行；带版本保护的写入仍会拒绝同一次调用中读取与写入之间发生的修改。
- **语法检查只覆盖 Python 与 JSON** — 其他语言不报告诊断。
- **快照只保存在内存中** — 不会在进程重启或 Session 回放后保留，且存储超出预算后会淘汰最旧的快照。
- **先读后改策略** — 挂载 `dsh-fs-observation-policy` 时，直接依据 `pc_search_files` 结果的编辑会被拒绝，直到用 `pc_read_file` 读取该文件；拒绝信息会说明这一点。
- **操作面向 UTF-8 文本** — 非 UTF-8 的行没有搜索锚点，无法被定位。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者工作背景 — 点击展开</summary>

无。

</details>
