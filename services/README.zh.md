# services

[English](README.md) | 中文

DSH 插件消费的 Python 服务，每个服务都有自己的版本锁、安装检查与 README。它们是包的依赖而不是包本身：`packages/*` 可以读取它们、经进程边界启动它们，但绝不把它们引入 JavaScript 模块图。

| 服务 | 版本 | 消费方 | 边界 |
| --- | --- | --- | --- |
| [`hyperpipe-mcp3`](./hyperpipe-mcp3/README.zh.md) | 0.3.0 | [`packages/hyperpipe/sandbox`](../packages/hyperpipe/sandbox/README.zh.md) | 原样 vendored 自 HyperPipe-MCP3 v0.3；以 `python3 -I -u hyperpipe_worker.py` 经 NDJSON 启动 |

## 规则

1. **Vendor 而不 fork。** 服务的 Python 从上游项目复制，并在 `upstream-manifest.json` 中按版本与逐文件 SHA-256 锁定。行为改动走上游，再重新 vendored。
2. **证明边界。** 每个服务都提供 `scripts/verify_vendored.py` 检查版本锁与哈希，并提供安装/运行入口，向宿主插件报告所需路径。
3. **说一种线协议。** 宿主插件通过有文档的、按行的 stdin/stdout 协议与服务通信——绝不通过 Python import、沙箱可达的 socket 或共享可变文件。

## 检查本目录

```bash
services/hyperpipe-mcp3/scripts/install.sh --check      # version, hashes, worker smoke test
services/hyperpipe-mcp3/scripts/install.sh --print-paths # HYPERPIPE_PYTHON / _WORKER / _SIDECAR_ROOT
```
