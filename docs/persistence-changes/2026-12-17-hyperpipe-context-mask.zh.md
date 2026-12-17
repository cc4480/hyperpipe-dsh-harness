---
description: "记录持久化类型更改及其兼容性确认。"
kind: persistence-change
---

# 2026-12-17-hyperpipe-context-mask

[English](2026-12-17-hyperpipe-context-mask.md) | 中文

## 概述

新增持久化的 `hyperpipe/context-mask` 事件，记录一次 epoch 边界的观察屏蔽决策。

## 目录

- [声明](#declaration)
- [兼容性](#compatibility)
- [验证](#verification)
- [开发备注](#dev-note)

<a id="declaration"></a>
## 声明

```yaml persistence-change
schemaVersion: 1
id: 2026-12-17-hyperpipe-context-mask
baseline: false
changes:
  - root: "event:hyperpipe/context-mask"
    previous: null
    after: "eca938b2db1071def24e8938d8b71e0df3cde0104e7cec18fcf7eaf2a72e3486"
    decision: same-version
```

<a id="compatibility"></a>
## 兼容性

同一 Session 格式版本下新增根。既有日志不含该事件，仍保持完整有效。早于该事件版本的读取器不认识该事件类型；其标准的未知事件处理会不透明地保留它，并在变更前拒绝不支持的必需事件，因此不会发生静默截断。新读取器从该事件派生出与写入方相同的屏蔽请求，因为负载携带 epoch、边界轮次、keepRecent 视野以及被屏蔽节点的句柄与序号。

<a id="verification"></a>
## 验证

pnpm exec vitest run packages/context/hyperpipe-context：5 个文件、19 个测试通过；epoch-masking 规格断言了记录的事件负载与回放投影。

<a id="dev-note"></a>
## 开发备注

无。
