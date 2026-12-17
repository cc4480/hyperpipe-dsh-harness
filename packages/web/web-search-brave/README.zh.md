---
description: "ctx.web 的 Brave Search 提供方：部署方如何通过 Brave Search API 挂载独立网页搜索，并逐次解析存储的 Brave API 密钥。"
kind: "package-reference"
---

# @deepseek-ai/dsh-web-search-brave

[English](README.md) | 中文

## 概述

有了 `dsh-web-search-brave`，harness 可以通过 Brave Search API（一个独立索引）检索 web，使用存储的 Brave API 密钥（默认 `BRAVE_API_KEY`）或字面值 `apiKey`。当部署希望搜索独立于其模型提供方、且持有 Brave 密钥时选择它；免费额度适合轻量使用。每次搜索是一次直接 API 请求，不消耗辅助模型轮次。对没有可用凭据的模型请求，提供方报告自身未就绪，因此 `dsh-tool-web` 会对该请求撤下 `web_search`；仍然到达的调用以结构化错误失败。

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

在已加载 web 服务的组合中挂载本提供方；它以 `brave-search` 搜索提供方身份注册，因此当它是唯一可用的搜索后端时，`ctx.web.search()` 会自动解析到它——也可以用 `searchProvider: brave-search` 固定（[提供方选择](../web/README.zh.md#provider-selection)）。与 DeepSeek 后端不同，它不需要模型路由或账号：一次搜索就是一次直接的 Brave Search API 请求。

### 何时选择

当部署希望 web 搜索独立于其模型提供方、且持有 Brave Search API 密钥时选择此后端——免费额度适合轻量使用。每次搜索是一次 GET，不消耗辅助模型轮次，因此延迟与成本仅为该 API 请求本身。没有 Brave 密钥时避免使用它：DeepSeek 后端改为复用会话凭据。

### 最小配置

加载 web 服务与本提供方；密钥在已挂载 `ctx.credentials` 服务时从其解析，否则从启动环境解析。搜索端点默认 `https://api.search.brave.com/res/v1`，并追加 `/web/search`。`dsh` 启动器从启动环境或 `$DSH_HOME/.env` 接受环境变量，绝不从项目 `.env` 接受（[app-boot](../../boot/app-boot/README.zh.md)）。

```yaml
- name: '@deepseek-ai/dsh-web'
- name: '@deepseek-ai/dsh-web-search-brave'
  config:
    apiKeyEnv: BRAVE_API_KEY
```

| 字段 | 默认值 | 含义 |
|---|---|---|
| `apiKey` | 未设置 | Brave API 密钥字面值；优先使用 `apiKeyEnv`，避免密钥进入配置。非空字面值优先于 `apiKeyEnv` |
| `apiKeyEnv` | `BRAVE_API_KEY` | 每次搜索通过 `ctx.credentials` 解析的凭据引用；没有该服务时从启动环境解析。需要密钥却解析不到时，搜索以 `WEB_PROVIDER_CREDENTIAL_MISSING` 失败；不符合凭据引用语法的名称使提供方不可用 |
| `baseURL` | `https://api.search.brave.com/res/v1` | Brave Search API 端点基址；追加 `/web/search`，并去掉尾部斜杠。无法解析或内嵌凭据的值使提供方不可用 |

生成的[配置目录](../../../docs/config-catalog.zh.md#deepseek-aidsh-web-search-brave) 列出所有接受的字段。每次搜索从即时 Config 引用捕获选项。

<a id="authentication"></a>
### 鉴权

配置了字面值 `apiKey` 时搜索发送它，否则每次搜索通过 [`ctx.credentials`](../../credentials/credentials/README.zh.md)——web 设置存储会写入它——解析一次 `apiKeyEnv` 引用；没有挂载凭据服务时从启动环境解析。密钥只作为 `X-Subscription-Token` 标头发送，绝不记录日志，也绝不跟随重定向：HTTP 重定向在联系 `Location` 目标之前即被拒绝。逐次解析意味着在 web 设置中存储或轮换的密钥无需重启即可到达下一次搜索。

提供方的 `ready()` 回答下一次搜索在任何模型路由上是否有凭据：非空字面值密钥，或 `ctx.credentials.describe` 报告 `apiKeyEnv` 引用已配置（没有该服务时，启动环境必须携带它）。凭据存储读取失败回答 false。本提供方是被选中的搜索提供方时，[`dsh-tool-web`](../tool-web/README.zh.md#search-readiness) 会对它回答 false 的每个请求撤下 `web_search` 及其提示词说明。只检查存在性：错误的密钥视为就绪，并使每次调用失败。HTTP 401 或 403 以 `WEB_PROVIDER_CREDENTIAL_MISSING` 失败，并附带更换存储密钥的指引。

### 搜索返回什么

`content` 始终省略：Brave Search API 不返回本提供方信任的答案文本。`sources[]` 来自 `web.results[]`——`url` 与 `title` 直接取自结果，`snippet` 取自 `description`，`summary` 取自以换行连接的 `extra_snippets`，`publishedAt` 取自 `page_age`；没有可用 URL 的条目被跳过。请求询问 `count = min(maxResults ?? 10, 20)`，服务在返回时通过截断并标记强制执行最终的 `maxResults` 上限。

### 失败与恢复

失败抛出带机器可路由错误码的 `WebError`：凭据缺失或被 Brave 拒绝是 `WEB_PROVIDER_CREDENTIAL_MISSING`，调用方取消——包括它中断的凭据读取——是 `WEB_ABORTED`，提供方或传输失败（包括 HTTP 429 与无法处理的响应正文）是 `WEB_PROVIDER_ERROR`。分发后的每个失败都指明已解析的搜索端点。若端点非预期，消息会告知会话模型引导用户进入 Plugins > Built-in plugin settings > Web search and fetch，在 Search 下选择 Brave Search 并保存其 Base URL。该设置页不可用时，消息指明 `web-search-brave.baseURL` 作为部署配置替代。模型不得选择或更改端点。面向模型的 `web_search` 工具在自己的错误包装下呈现这段文本。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现内部——点击展开</summary>

本节解释提供方背后的设计决策；可观察行为已在[使用本包](#use-this-package)完整覆盖。

### 设计理念

提供方建立在两个承诺上：

- **一次直接检索请求。** 每次搜索是对 Brave Search API 的一次 GET；不消耗辅助模型轮次，结果只来自结构化的 `web.results` 数组，绝不取自抓取的文本。
- **存储的密钥，逐次搜索解析。** 提供方不新增自己的秘密：字面值 `apiKey` 优先，否则 `apiKeyEnv` 引用每次搜索通过凭据 seam 解析一次。已挂载的凭据服务是权威来源；没有它时从启动环境读取密钥。密钥绝不记录日志，重定向被拒绝，因此密钥标头不会泄漏到 `Location` 目标。

### 源码地图

| 文件 | 角色 |
|---|---|
| [`src/index.ts`](src/index.ts) | Config schema、逐次搜索选项捕获与注册生命周期 |
| [`src/provider.ts`](src/provider.ts) | `BraveSearchProvider`：密钥解析、GET 分发、响应映射、错误与取消处理 |

### 请求流程

每次搜索把当前 Config 值捕获为提供方选项——端点、字面值密钥、密钥引用——然后在调用方取消信号下解析凭据（字面值密钥，或经 `ctx.credentials`／启动环境解析引用），并以 `X-Subscription-Token` 分发一次 GET。响应的 `web.results[]` 成为 `sources[]`；服务在返回时强制执行请求的来源上限。就绪判断捕获相同选项但不读取密钥值：它询问 `ctx.credentials.describe()`（或启动环境）该引用是否已配置。字面值密钥始终视为已配置。

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

当包级约定不够用时阅读以下页面。它们从共享词汇逐步进入服务、面向模型的工具与设计依据。

- [web 子系统](../../../docs/subsystems/web.zh.md)——穷尽式的搜索请求／结果词汇与错误码。
- [web 包映射](../README.zh.md)——Web 包家族与各角色。
- [dsh-web](../web/README.zh.md)——本提供方注册进入的 web 服务。
- [dsh-tool-web](../tool-web/README.zh.md)——渲染本提供方来源的面向模型 `web_search` 工具。
- [生成配置目录](../../../docs/config-catalog.zh.md#deepseek-aidsh-web-search-brave)——每个受支持配置字段及其源声明。
- [web 能力 seam 决策](../../../.agents/notes/implemented/architecture/2026-06-24-web-capability-seam.zh.md)——搜索与抓取为何共用一项提供方选择服务。
- [搜索就绪决策](../../../.agents/notes/implemented/architecture/2026-09-27-web-search-offered-by-provider-readiness.zh.md)——本提供方为何报告就绪状态，而由 `dsh-tool-web` 撤下 `web_search`。

-----

<a id="model-experience"></a>
## 模型体验

### 间接的会话工具结果

#### 模型看到的内容

通过 `dsh-tool-web`，会话模型会看到 Brave `web.results` 中的 URL、标题、snippet、以换行连接的 `extra_snippets` 摘要与日期；不返回提供方答案文本。该提供方的具体失败消息包括指明 `BRAVE_API_KEY` 的带处理指引的凭据缺失消息、`Brave Search credential resolution failed: <error>` 和 `Brave Search aborted`。HTTP 401 或 403 会追加引导用户更换存储的 Brave API 密钥的指引。其他请求、HTTP 与响应正文失败会追加已解析端点及前述条件式配置指引。错误包装属于消费方。

#### Token 影响

注册不会直接产生会话 token。结果 token 随返回源、snippet 与摘要增长；`count` 把请求结果上限设为 20，随后服务强制执行请求的来源上限。

#### KV Cache 影响

仅追加；新可见内容位于可复用请求前缀之后，不会使现有 KV Cache 条目失效。

### 会话工具列表（间接）

#### 模型看到的内容

本提供方被选中时，它未就绪的会话请求既不包含 `web_search` 的 schema，也不包含它的提示词说明；该效果由 [`dsh-tool-web`](../tool-web/README.zh.md#search-readiness) 负责。

#### Token 影响

撤下时，请求中不再包含 `web_search` 的 schema 及其提示词说明。

#### KV Cache 影响

重新提供或移除 `web_search` 会按 [`dsh-tool-web`](../tool-web/README.zh.md#search-readiness) 所述改变声明的工具。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>


这些限制说明提供方在哪些情况下不完整或昂贵。它们是当前包约束。

- **提供方选择看不到缺失的密钥**——同步可用性检查无法查询异步凭据存储，因此 `ctx.web` 仍会选中没有密钥的提供方，直接搜索会以 `WEB_PROVIDER_CREDENTIAL_MISSING` 失败；异步的 `ready()` 只影响哪些模型请求会获得 `web_search`。
- **就绪判断只检查凭据是否存在，不检查是否有效**——错误的密钥视为就绪，因此 `web_search` 继续提供，每次调用都以结构化错误失败。
- **没有请求节流**——与 [dsh-web-deepseek-api](../web-deepseek-api/README.zh.md) 不同，本提供方不对请求节流；Brave 免费额度允许每秒一次请求，HTTP 429 会使调用失败。
- **`count` 上限为 20**——更大的 `maxResults` 只能由服务在事后截断，超量返回的来源仍消耗 token。
- **`snippet` 与 `summary` 取决于响应**——不返回 `description` 或 `extra_snippets` 的端点产生没有它们的来源。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

`tests/brave.spec.ts` 覆盖响应映射、可用性与就绪判断、搜索调用（含重定向拒绝与缺密钥错误）以及插件注册；`tests/settings.spec.ts` 覆盖 web 设置段。编辑行为时，以上模型体验与限制仍是权威依据。

</details>
