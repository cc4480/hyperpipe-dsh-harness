# HyperPipe 扩展

[English](hyperpipe.md) | 中文

HyperPipe 的 fork 在模型执行周围增加了两个 Host 服务：用于 Code Mode 的受限 Python worker 池（`ctx.hyperpipeSandbox`）和请求上下文策略（`ctx.hyperpipeContext`）。[sandbox 包](../../packages/hyperpipe/sandbox/README.zh.md)与 [context 包](../../packages/context/hyperpipe-context/README.zh.md)拥有各自的配置与行为；[code-mode 桥接](../../packages/hyperpipe/codemode/README.zh.md)与[二进制工具](../../packages/hyperpipe/tool-binaries/README.zh.md)消费这些服务，不定义自己的服务。

## 受限 Code Mode worker

`ctx.hyperpipeSandbox` 预热一个受限的 Python worker 池，这些 worker 对注入的 `tools.*` 函数执行异步 Python 函数体。每个 worker 在可用时运行于 `bwrap --unshare-net` 之后，否则作为隔离的 subprocess 运行。一次派发返回完成的结果、暂停的审批点或已分类的失败；超过截止时间会杀死并替换该 worker。[HyperPipe 失败分类](../hyperpipe-failure-taxonomy.zh.md)拥有上报给 host 的拒绝、中止与暂停类别。

## 请求上下文策略

`ctx.hyperpipeContext` 在每一步保持已提交系统前缀逐字节一致，只在固定 epoch 边界记录持久的观察屏蔽事件，并在不可信工具输出被记录之前将其包裹。`stats(session)` 返回每个会话的前缀守卫与屏蔽计数器的不可变快照。该插件不添加系统提示词文本，也不定义工具。

<!-- BEGIN GENERATED cordis-surface (gen-cordis-catalog.ts) — do not edit between markers -->

<a id="cordis-surface"></a>

## Cordis API

Generated from source by `scripts/gen-cordis-catalog.ts` (verified fresh by `pnpm run verify-cordis-catalog` in doc-sync; regenerate with `pnpm run gen-cordis-catalog`) — the language sides differ only in locale-specific paired document paths. Signature blocks use a `ts cordis-catalog` fence and keep the original source JSDoc; dispatch modes are defined in the [primer](../cordis-primer.zh.md#dispatch-modes), and the framework-inherited `ctx` API lives in [cordis-api/inherited.md](../cordis-api/inherited.md).

<a id="ctxhyperpipecontext--hyperpipecontext"></a>

### `ctx.hyperpipeContext` — `HyperpipeContext`

HyperPipe epoch context service.

```ts cordis-catalog
/**
 * Read the current immutable counters for one session.
 * @param session - session to inspect.
 * @returns a detached snapshot of the session's policy counters.
 */
stats(session: Session): SessionContextStats
```

Types: [Session](session.zh.md)

Source: [`packages/context/hyperpipe-context/src/index.ts`](../../packages/context/hyperpipe-context/src/index.ts)

<a id="ctxhyperpipesandbox--hyperpipesandbox"></a>

### `ctx.hyperpipeSandbox` — `HyperPipeSandbox`

Pre-warmed, OS-confined Code Mode execution for HyperPipe-MCP3.

Prewarm once (`await ctx.hyperpipeSandbox.prewarm()`), then dispatch with HyperPipeSandbox.execute. A dispatch to a warm worker costs a queue pop; a cold one pays a confined fork, which the pool hides after startup.

```ts cordis-catalog
/**
 * Fill the idle set. Optional: the first dispatch fills it on demand.
 * @returns how many workers are idle afterwards.
 */
async prewarm(): Promise<number>

/**
 * Execute one async Python body.
 * @param request - code, tool dispatcher, deadline and execution id.
 * @returns the classified execution result.
 */
async execute(request: ExecutionRequest): Promise<ExecutionResult>

/**
 * Convenience dispatch that services tool calls from one callback.
 * @param code - async Python body.
 * @param invoke - tool dispatcher.
 * @param options - optional deadline and execution id.
 * @returns the classified execution result.
 */
async run(code: string, invoke: ToolInvoker, options: { timeoutMs?: number; executionId?: string } = {}): Promise<ExecutionResult>

/**
 * Confinement facts plus pool counters and dispatch latencies.
 * @returns the current sandbox status and pool statistics.
 */
status(): SandboxStatus

/** Terminate every idle worker and wait for in-flight spawns. */
async shutdown(): Promise<void>
```

Source: [`packages/hyperpipe/sandbox/src/index.ts`](../../packages/hyperpipe/sandbox/src/index.ts)
<!-- END GENERATED cordis-surface -->
