# HyperPipe extensions

English | [中文](hyperpipe.zh.md)

HyperPipe's fork adds two host services around model execution: a confined Python worker pool for Code Mode (`ctx.hyperpipeSandbox`) and a request-context policy (`ctx.hyperpipeContext`). The [sandbox package](../../packages/hyperpipe/sandbox/README.md) and the [context package](../../packages/context/hyperpipe-context/README.md) own their configuration and behavior; the [code-mode bridge](../../packages/hyperpipe/codemode/README.md) and [binary tools](../../packages/hyperpipe/tool-binaries/README.md) consume these services and define no services of their own.

## Confined Code Mode workers

`ctx.hyperpipeSandbox` pre-warms a pool of confined Python workers that execute an async Python body against injected `tools.*` functions. Each worker runs behind `bwrap --unshare-net` when available, otherwise as an isolated subprocess. A dispatch returns a completed result, a paused approval point, or a classified failure; a deadline kills and replaces the worker. The [HyperPipe failure taxonomy](../hyperpipe-failure-taxonomy.md) owns the refusal, abort, and pause classes reported to hosts.

## Request-context policy

`ctx.hyperpipeContext` keeps the committed system prefix byte-identical on every step, records durable observation-mask events only on fixed epoch boundaries, and envelops untrusted tool output before it is logged. `stats(session)` returns an immutable per-session snapshot of the prefix guard and masking counters. The plugin adds no system-prompt text and defines no tools.

<!-- BEGIN GENERATED cordis-surface (gen-cordis-catalog.ts) — do not edit between markers -->

<a id="cordis-surface"></a>

## Cordis API

Generated from source by `scripts/gen-cordis-catalog.ts` (verified fresh by `pnpm run verify-cordis-catalog` in doc-sync; regenerate with `pnpm run gen-cordis-catalog`) — the language sides differ only in locale-specific paired document paths. Signature blocks use a `ts cordis-catalog` fence and keep the original source JSDoc; dispatch modes are defined in the [primer](../cordis-primer.md#dispatch-modes), and the framework-inherited `ctx` API lives in [cordis-api/inherited.md](../cordis-api/inherited.md).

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

Types: [Session](session.md)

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
