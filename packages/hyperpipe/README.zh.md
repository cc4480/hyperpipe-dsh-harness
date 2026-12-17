---
description: "hyperpipe 包组：围绕 HyperPipe 扩展接缝的受限 Code Mode worker 池、MCP code-mode 桥与原生二进制工具。"
kind: "package-group"
---

# hyperpipe/ — HyperPipe 扩展包

[English](README.md) | 中文

## 概述

`hyperpipe/` 组包含围绕模型循环的 HyperPipe 扩展包：`sandbox/` 注册 `ctx.hyperpipeSandbox`，一个预热的受限 Python worker 池；`codemode/` 通过两个工具把模型桥接到一个 MCP `2026-07-28` 端点；`tool-binaries/` 把精选的本地可执行文件清单变成原生 `bin_<name>` 工具。[请求上下文策略](../context/hyperpipe-context/README.zh.md) 则与其他上下文插件放在一起。每个包 README 负责其契约与配置；子系统页负责生成的 Cordis 接口面。

## 目录

- [包](#packages)
- [相关文档](#related-documentation)
- [开发备注](#dev-note)

-----

<a id="packages"></a>
## 包

下列包扩展 Code Mode 执行与模型工具投递；服务接口面属于子系统参考，worker 程序属于 Python sidecar。

| 包 | 职责 | ctx key |
|---|---|---|
| [`sandbox/`](sandbox/README.zh.md) | 基于 NDJSON sidecar 边界的预热受限 Python Code Mode worker 池 | `ctx.hyperpipeSandbox` |
| [`codemode/`](codemode/README.zh.md) | 通往单个 MCP 2026-07-28 端点的双工具桥（`mcp_search`、`mcp_execute`） | 注册到 `ctx.tools` |
| [`tool-binaries/`](tool-binaries/README.zh.md) | 面向精选本地二进制清单的原生 `bin_<name>` 工具 | 注册到 `ctx.tools` |

-----

<a id="related-documentation"></a>
## 相关文档

- [HyperPipe 子系统](../../docs/subsystems/hyperpipe.zh.md)——HyperPipe 服务及其失败类的生成 Cordis 接口面。
- [hyperpipe-mcp3 sidecar 服务](../../services/hyperpipe-mcp3/README.zh.md)——vendored Python 部分、其 worker 程序与边界不变量。
- [HyperPipe 失败分类](../../docs/hyperpipe-failure-taxonomy.zh.md)——宿主分类的拒绝、中止与暂停码。

<a id="dev-note"></a>
## 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

无。

</details>
