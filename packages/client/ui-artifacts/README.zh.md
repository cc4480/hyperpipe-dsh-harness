---
description: "Web GUI 的持久工件：每一轮创建或更改的每个文件都会复制到持久存储中，工件侧边栏页面列出保存的副本并提供打开每个副本的方式；面向工件体验的用户和维护者。"
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-artifacts

[English](README.md) | 中文

## 概述

本包负责保存工件：当一轮结束且 Host 宣布其更改的文件时，节点半部会将每个列出的文件复制到带有 JSONL 索引的持久存储目录中，其生命周期超过 Session 和 Host 进程。浏览器半部在右侧边栏添加一个工件页面，按从新到旧的顺序列出保存的副本并打开每个副本。更改文件卡片和审查仍归 [ui-deliverables](../ui-deliverables/README.zh.md) 所有；本包仅拥有持久副本及其页面。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [进一步探索](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与后续工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

---

<a id="use-this-package"></a>
## 使用本包

将此插件与 `workspace-changes` 一起挂载；之后每个宣布的回合都会保存其文件。存储根目录是 `root` 配置字段（未设置时为 Host 工作目录下的 `artifacts` 目录），`maxFileBytes` 默认将单个保存文件的上限设为 25 MB。侧边栏指南新增一个工件条目；它打开的页面列出每个保存副本的源路径、轮次、大小和日期，点击一行会在新的浏览器标签页中打开该副本。内容已存在于索引中的文件不会重复复制；更改过的文件会保存为一条新记录。

<a id="understand-the-implementation"></a>
## 理解实现

节点半部监听 `workspace/changes` Session 事件，通过 `workspaceChanges` 服务解析每个摘要，并将仍存在的列出文件复制到 `<root>/<day>/<session>/<name>`，每次保存向 `<root>/index.jsonl` 追加一条记录。它在 Connection 的认证围栏内提供两个路由：`GET /api/artifacts.list` 按从新到旧的顺序返回记录，`GET /api/artifacts.file?id=…` 返回一个副本的字节。浏览器半部注册 `artifacts` 页面类型及其主体；主体通过一次性获取存储读取列表路由，并按需重新加载。

<a id="further-exploration"></a>
## 进一步探索

- [ui-deliverables](../ui-deliverables/README.zh.md) — 本页面所补充的每轮更改文件卡片和交付卡片。
- [workspace-changes](../../deliverables/workspace-changes/README.zh.md) — 其回合摘要驱动保存的 Host 插件。

<a id="model-experience"></a>
## 模型体验

### 保存的工件副本

#### 模型看到什么

模型看不到任何新东西。本包不注册任何工具、提示词段或 Session 事件；模型通过普通工具创建或更改的文件由 Host 在回合结束后复制，触发条件是 `workspace-changes` 已经记录的 `workspace/changes` 事件，模型不会收到任何工件句柄、列表或确认。

#### Token 影响

无 token 成本：不向任何请求添加工具定义、提示词文本或结果文本。

#### KV Cache 影响

无影响：本包不追加任何提示词文本、工具定义或 Session 消息，因此请求前缀不变。

## 已知限制与后续工作

<a id="known-limitations-and-deferred-work"></a>

- **删除的文件不会保存**——一轮中删除的文件在回合摘要到达时已不存在，因此不会复制。
- **超限文件会被跳过**——超过 `maxFileBytes`（默认 25 MB）的文件不会被复制，并在 Host 日志中留下警告。
- **页面不提供删除或重命名**——存储目录在磁盘上管理，而不是通过工件页面操作。
- **同名文件共享目录**——副本保留文件的基名，因此同一 Session 同一天的两个同名文件落在同一目录，后一个带有哈希后缀。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

无。

</details>
