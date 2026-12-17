---
description: "HyperPipe 到单个 MCP 2026-07-28 端点的 code-mode 桥：在两个工具表面之下提供 SEP-2243 头、SEP-2549 目录缓存、SEP-2322 暂停、40,000 字符返回上限与注入清洗，供本桥的用户与维护者阅读。"
kind: "package-reference"
---

# @deepseek-ai/dsh-hyperpipe-codemode

[English](README.md) | 中文

## 概述

`dsh-hyperpipe-codemode` 通过两个工具把模型桥接到一个 MCP `2026-07-28` 端点：`mcp_search` 把远端目录列为每个工具一行短描述，`mcp_execute` 运行结构化的 `{ tool, arguments }` 批次。插件承担 SEP-2243 头、fail-closed 的 SEP-2549 目录缓存、SEP-2322 `input_required` 暂停、40,000 字符返回上限与不透明 `hdl_` 句柄、注入清洗，以及三层路由器。远端可以暴露任意数量的工具，而模型始终只看到两个工具定义。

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

HyperPipe 到 MCP `2026-07-28` 端点的 code-mode 桥。无论远端暴露多少个工具，模型都只看到两个工具（`mcp_search`、`mcp_execute`）；插件在它们之下承担协议契约。

```yaml
- id: hyperpipe-codemode
  name: '@deepseek-ai/dsh-hyperpipe-codemode'
  config:
    endpoint: http://127.0.0.1:8790/mcp
    scope: main
    ttlMs: 60000
    returnCap: 40000
    headers:
      Authorization: Bearer ${MCP_TOKEN}
```

| 字段 | 默认值 | 含义 |
|---|---|---|
| `endpoint` | 必填 | 绝对的 `http`/`https` MCP Streamable HTTP 端点 |
| `scope` | `default` | 私有目录的存储作用域键 |
| `ttlMs` | `60000` | 服务端未声明 `ttlMs` 时授予的信任时长 |
| `returnCap` | `40000` | 输出字符预算；`40000` 是硬上限 |
| `headers` | `{}` | 合并到每个请求的额外请求头 |
| `requestTimeoutMs` | `30000` | 每请求超时 |
| `maxPages` | `20` | 每个目录的 `tools/list` 分页上限 |

加载时遇到非绝对或非 HTTP 端点、空 `scope`，或高于 `40000` 的 `returnCap` 会失败。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现内部细节——点击展开</summary>

### 线协议

每个请求都是一个携带 `MCP-Protocol-Version: 2026-07-28` 与 `Mcp-Method` 的 `POST`；`tools/call` 额外携带 `Mcp-Name` 与 `X-Audit-Tag: codemode.<stage>`（SEP-2243）。`tools/list` 不命名任何工具，因此既不携带 `Mcp-Name` 也不携带审计标记。

| 要求 | 实现 |
|---|---|
| SEP-2243 请求头 | `src/protocol.ts` 中的 `mcpHeaders()` |
| SEP-2549 目录同步 | `src/catalog.ts` 中的 `CatalogSync` — 遵守 `ttlMs` 与 `cacheScope`，并以 fail-closed（`E_CATALOG_STALE`）拒绝提供过期目录 |
| SEP-2322 MRTR | `src/mrtr.ts` 中的 `MrtrCoordinator` — `input_required` 结果变为携带 `seq` 与 `resumeId` 的 `paused` 状态 |
| 返回上限 | `src/handles.ts` 中的 `applyReturnCap` — 超过 40,000 字符的负载移到宿主侧并由 `hdl_<10 hex>` 句柄引用 |
| 注入清洗 | `src/sanitize.ts` 中的 `sanitizeTool` — 去除控制/ANSI 序列、聊天模板标记、携带指令的标签与指令短语 |
| 三层路由 | `src/router.ts` 中的 `route` — `tool_count <= 16` 的单次调用 → `direct_tool_call`；`> 16` 的单次调用 → `tool_search_only`；链式/扇出调用 → `code_mode` |

</details>

-----

<a id="further-exploration"></a>
## 延伸阅读

- [HyperPipe 子系统](../../../docs/subsystems/hyperpipe.zh.md)——HyperPipe 扩展的生成 Cordis 接口面。
- [hyperpipe-sandbox](../sandbox/README.zh.md)——承载自由形式 code mode 的受限 Python worker 池。
- [HyperPipe 失败分类](../../../docs/hyperpipe-failure-taxonomy.zh.md)——宿主分类的拒绝、中止与暂停码。

-----

<a id="model-experience"></a>
## 模型体验

### MCP 目录搜索

#### 模型看到什么

`mcp_search` 返回 `tool_count`，外加每个工具一行：工具名与至多 160 字符的描述。这是目录文本到达模型的唯一入口，到达前由 `sanitizeTool` 去除控制序列、聊天模板标记与携带指令的内容。

#### Token 影响

两个工具定义取代远端的整个目录，因此无论服务端暴露多少工具，工具列表都保持在几百个 token；每次 `mcp_search` 结果按返回的每个工具一行计费，描述上限 160 字符。

#### KV Cache 影响

只要注册不变，两个工具定义就是前缀稳定的；目录文本只通过追加的工具结果进入，因此后续轮次复用之前的前缀。

### MCP 工具执行

#### 模型看到什么

`mcp_execute` 运行结构化的 `{ tool, arguments }` 批次，并原样返回至多 40,000 字符的工具结果。超过时，`applyReturnCap` 把负载移到宿主侧并由 `hdl_<10 hex>` 句柄引用，只返回预览，因此长结果只多花一轮而不是撑爆上下文。

#### Token 影响

每次调用最多原样返回 40,000 字符；更长的负载只返回预览加 `hdl_` 句柄，取回需要额外一轮工具调用，且返回的文本在压缩前每轮都会重发。

#### KV Cache 影响

执行结果追加在可复用的请求前缀之后；会话中更早的内容不变。

### 暂停的输入请求

#### 模型看到什么

`input_required` 结果经 `MrtrCoordinator` 变为携带 `seq` 与 `resumeId` 的 `paused` 状态，桥不会再为该调用执行任何内容。

#### Token 影响

暂停的调用自身不产生工具结果正文，因此在宿主恢复它或报告待处理的输入请求之前不增加 token。

#### KV Cache 影响

暂停只在前缀之后追加自己的结果帧，因此之前缓存的条目保持有效。

## 已知限制与后续工作

<a id="known-limitations-and-deferred-work"></a>

- 暂停的调用保存在进程内；宿主重启会丢失待处理的 `resumeId`（持久回放属于 `dsh-plugin-hyperpipe-replay`）。
- `mcp_execute` 运行结构化的 `{ tool, arguments }` 批次；自由形式 Python code mode 属于 sandbox 插件。
- 尚无真实组合测试通过 Loader 启动本插件；测试套件以 registry 桩和打桩的 HTTP 层驱动 `apply`。

-----

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

`tests/` 下每一层都有自己的套件：协议头、目录缓存、MRTR 暂停、返回句柄、路由器、清洗器、gate、HTTP 传输，以及以 registry 桩和打桩 HTTP 层驱动 `apply` 的插件入口测试。

```sh
PATH=/home/celos/.nvm/versions/node/v24.22.3/bin:$PATH ./node_modules/.bin/vitest run packages/hyperpipe/codemode
```

</details>
