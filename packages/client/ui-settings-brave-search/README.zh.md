---
description: "dsh Web 客户端插件页上的 Brave 搜索设置页：web-search-brave 命名空间的 API 密钥凭据。"
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-settings-brave-search

[English](README.md) | 中文

## 概述

在侧栏打开**插件**，在官方分组里选择 **Brave 搜索**，即可设置 Brave 搜索使用的 API 密钥。密钥通过凭据域存储，引用名由 `web-search-brave` 命名空间的 `apiKeyEnv` 指定（默认 `BRAVE_API_KEY`），绝不写入配置文件。页面只在 Host 服务 `web-search-brave` 命名空间期间存在。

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

官方分组里的 **Brave 搜索**卡片打开这一页。**API 密钥**输入框起始为空，只报告是否已配置密钥；输入即暂存草稿，点击**保存**才通过凭据域写入，并回读 Host 是否已持有该密钥。留空的草稿会保留已存储的密钥。部署从进程环境取得的密钥在这里不可写，控件会禁用。字段下方的提示写明凭据引用名，再下一行说明在哪里获取密钥。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现细节——点击展开</summary>

宿主半侧是一个空的 `apply`，只为让本包占一条 Loader 行，客户端模块系统据此送出浏览器半侧。浏览器半侧通过 `ctx.configForms.get` 绑定 `web-search-brave` 命名空间，用 `ui-primitives` 的共享 `SettingsFormModel` 在 `BraveSearchCardController` 里维护只含一个只写字段的暂存表单，并通过 `ctx.configForms.whileServed` 把 `BraveSearchCard` 注册进插件页的 `plugins.item` slot。密钥草稿属于输入时指向的引用，引用变化即丢弃；保存时按该引用写入。页面文案在本包的 `settings.braveSearch` 字典里。

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

- [ui-plugin-manager](../ui-plugin-manager/README.zh.md)——插件页以及本页注册进去的 `plugins.item` slot。
- [ui-settings](../ui-settings/README.zh.md)——本页依赖的设置 scope 与"命名空间被服务期间"的监视。
- [ui-primitives](../ui-primitives/README.zh.md)——本页渲染的设置表单模型与密钥字段。
- [ui-settings-web-search](../ui-settings-web-search/README.zh.md)——本页沿用的旧版密钥机制。

-----

<a id="model-experience"></a>
## 模型体验

无，本包是浏览器侧的设置界面，不注册任何模型面。

#### KV 缓存影响

无；本包既不组装也不发送提供方请求。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>

- **只写一个凭据，不编辑节内字段**——本页只写 API 密钥；提供方的其他设置仍只能在 YAML 里配置。
- **依赖其他插件的命名空间**——卡片只在某个 Host 插件服务 `web-search-brave` 期间出现；本包不注册自己的命名空间。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者工作上下文——点击展开</summary>

无。

</details>
