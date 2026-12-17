---
description: "面向精选本地二进制清单的原生模型工具：通过 ctx.subprocess 仅以 argv 启动、输出上限，以及面向网络工具的目标范围门，供配置二进制工具的用户与维护者阅读。"
kind: "package-reference"
---

# @deepseek-ai/dsh-tool-binaries

[English](README.md) | 中文

## 概述

`dsh-tool-binaries` 为精选的本地二进制清单注册原生工具：每个条目变成一个 `bin_<name>` 工具，通过 `ctx.subprocess` 以参数数组启动可执行文件，不使用 shell、管道或 glob。结果携带退出码、有上限的 stdout 与 stderr 以及超时标记；`network` 工具拒绝回环之外或未配置为允许目标的主机。在 PTC 根 registry 下每个工具都是 `run_code` SDK 的方法，因此模型直接在代码中调用二进制，中间没有 MCP 服务器。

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

面向精选本地二进制清单的原生工具。每个条目变成一个工具 `bin_<name>`，通过 `ctx.subprocess` 以参数数组启动可执行文件：不使用 shell、管道或 glob。在 PTC 根 registry（`@deepseek-ai/dsh-tool-registry-ptc`）下，每个工具都是 `run_code` SDK 的方法，因此模型在代码中调用二进制，例如 `await tools.bin_jq({ args: ['--version'] })`，模型与进程之间没有 MCP 服务器。

```yaml
- id: tool-binaries
  name: '@deepseek-ai/dsh-tool-binaries'
  config:
    allowedTargets: [lab.example.com, .test.internal]
    binaries:
      - { name: jq, path: /usr/bin/jq, description: JSON query and transform. }
      - { name: nmap, path: /usr/bin/nmap, description: Port and service scanner., network: true }
```

| 字段 | 默认值 | 含义 |
|---|---|---|
| `binaries` | 必填 | `name`、绝对 `path`、单行 `description`、可选 `network` |
| `allowedTargets` | `[]` | 除本机外 `network` 二进制可指定的主机；前导 `.` 覆盖子域 |
| `defaultTimeoutMs` | `120000` | 调用未给出预算时的运行预算 |
| `maxTimeoutMs` | `600000` | 调用可请求的最大预算 |
| `maxOutputBytes` | `65536` | 保留的 stdout 字节数；stderr 保留其四分之一 |

路径是相对路径、可执行文件缺失，或两个名字映射到同一个工具名时加载失败。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现内部细节——点击展开</summary>

### 范围门

对 `network: true` 的二进制，argv 指名的每个主机（URL 主机、IPv4 地址与范围、裸主机名；选项名与类文件值被跳过）必须回环或属于允许目标。拒绝是一个以 `SCOPE DENIED` 开头的 `ToolArgsError`，且不会启动任何进程。

### 结果渲染

运行结果是 `{ binary, exitCode, stdout, stderr, timedOut }`，渲染为一行头、stdout 与可选的 `[stderr]` 段。头为 `<binary> exit=<exitCode>`，当截止时间结束运行时追加 ` (timed out)`；被信号终止的进程报告 `-1`。stdout 最多保留 `maxOutputBytes`，stderr 保留其四分之一。

</details>

-----

<a id="further-exploration"></a>
## 延伸阅读

- [HyperPipe 子系统](../../../docs/subsystems/hyperpipe.zh.md)——生成的 Cordis 接口面与同级 HyperPipe 扩展。
- [生成的配置目录](../../../docs/config-catalog.zh.md#deepseek-aidsh-tool-binaries)——全部可接受配置字段及其来源声明。
- [HyperPipe 失败分类](../../../docs/hyperpipe-failure-taxonomy.zh.md)——宿主分类的拒绝、中止与暂停码。

-----

<a id="model-experience"></a>
## 模型体验

### 二进制工具定义

#### 模型看到什么

每个清单条目新增一个工具 `bin_<name>`，带一行描述、一个字符串数组 `args` 与可选的 `timeoutMs`；描述写明参数规则（`no shell, pipes or globs`），网络工具还会写明配置目标警告。在 PTC 根 registry 下，每个工具都作为 `run_code` SDK 的方法出现，例如 `await tools.bin_jq({ args: ['--version'] })`。

#### Token 影响

每个二进制向工具列表增加约 60 个 token 的工具定义；在 PTC 下它们作为 SDK 方法出现在系统提示词中。

#### KV Cache 影响

只要清单与注册不变，工具定义就是前缀稳定的；新增、移除或重命名二进制会改变工具列表，从该点起使复用失效。

### 二进制运行结果

#### 模型看到什么

运行返回 `{ binary, exitCode, stdout, stderr, timedOut }`，渲染为一行头、stdout 与可选的 `[stderr]` 段。被拒绝的网络目标返回一个消息以 `SCOPE DENIED` 开头的 `ToolArgsError`，且不会启动任何进程。

#### Token 影响

每次运行 stdout 上限为 `maxOutputBytes`（默认 65,536 字节），stderr 为其四分之一；返回的文本在压缩前每轮都会重发。

#### KV Cache 影响

运行结果追加在可复用的请求前缀之后；会话中更早的内容不变。

## 已知限制与后续工作

<a id="known-limitations-and-deferred-work"></a>

- 主机检测是词法层面的：隐藏在被读取文件中的目标（例如目标列表）不会被检查。
- 尚无真实组合测试通过 Loader 启动本插件。
- 每个配置的二进制在加载时都必须是绝对路径下存在的可执行文件；相对路径、缺失文件或重复的工具名都会使配置校验失败。

-----

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

`tests/scope.spec.ts` 覆盖目标提取（`targetsOf`）、回环与允许主机匹配、拒绝列表、工具名清洗、默认值，以及显式的配置失败。运行套件：

```sh
PATH=/home/celos/.nvm/versions/node/v24.22.3/bin:$PATH ./node_modules/.bin/vitest run packages/hyperpipe/tool-binaries
```

</details>
