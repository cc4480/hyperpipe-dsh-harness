# @openuidev/observability - integration

Package: `@openuidev/observability` v0.0.4 (framework-free, zero-dependency event bus).
Companion package: `@openuidev/observability-cloud` (remote exporter - **not integrated**, see below).

## What the package is

A single shared in-memory event bus (`observability`) keyed on `globalThis` via
`Symbol.for("openui.observability")`, plus `toErrorInfo(value)` to normalize thrown
values. The bus is callable - `observability(level, detail)` - with shortcuts
`.info()`, `.warn()`, `.error()` and subscriptions `.listen(level, handler)` /
`.listenAll(handler)` returning a remover. Event envelope:
`{ level: "info" | "warning" | "error", timestamp: number, detail: ObservabilityDetail }`.
Zero dependencies, safe on server and browser, no I/O of any kind.

## Verdict on the cloud companion

`@openuidev/observability-cloud` is a network telemetry SDK: `init({ apiKey })` starts a
batched client that POSTs events to `https://ingest.thesys.dev/v1/events` (default
endpoint, overridable in the upstream source `DEFAULT_ENDPOINT`). That violates the
owner's requirement of **no outside connections and no telemetry**, so it is not
imported, not configured and must not be added here. The core package alone is fully
local and matches the requirement.

## What was built

`src/openui/observability/index.ts` - a self-contained local integration:

- re-exports `observability`, `toErrorInfo` and all public types (`Observability`,
  `ObservabilityDetail`, `ObservabilityErrorInfo`, `ObservabilityEvent`,
  `ObservabilityLevel`, `Remove`);
- `attachLocalObserver(options)` - subscribes a local sink to the bus and returns the
  remover. Default sink prints to `console.info` / `console.warn` / `console.error`
  with a `[openui]` prefix; options allow level filtering (`levels`), a custom
  in-memory `sink`, a custom `prefix` and an ISO `timestamp`;
- `noopSink` - a sink that discards everything, for a pure no-op observer;
- `reportError(kind, error, extra)` - emits a normalized error event using
  `toErrorInfo`, with extra structured fields spread into the detail.

The module has no import-time side effects: nothing subscribes or logs until
`attachLocalObserver` is called.

## Mounting in the app (later)

In a client component, attach once per mount and detach on unmount:

```tsx
"use client";
import { useEffect } from "react";
import { attachLocalObserver } from "@/openui/observability";

export function ObservabilityMount() {
  useEffect(() => attachLocalObserver({ levels: ["warning", "error"] }), []);
  return null;
}
```

Attach from the client only: on the server the bus is shared across requests, so each
attachment would otherwise accumulate listeners. Emit events anywhere with
`observability.error({ kind: "fetch:error", error: toErrorInfo(err) })` or
`reportError("fetch:error", err, { url })`.

## Verification

`npx tsc --noEmit` in `/home/celos/super-anything/ui` - exit 0, no errors.

---

**Status:** DONE

**Files:**
- `src/openui/observability/index.ts` (new)
- `src/openui/observability/INTEGRATION.md` (this file)

**What the app needs to do to mount it:** render a client component that calls
`attachLocalObserver()` in `useEffect` (returning its remover as cleanup), and use
`observability` / `reportError` to emit events. No package installation needed -
`@openuidev/observability` is already in `node_modules`.

**Summary:**
1. Core observability package is a purely local, zero-dependency event bus - integrated with a console/no-op local observer.
2. The cloud companion is a remote telemetry exporter to ingest.thesys.dev and is deliberately excluded per the no-telemetry requirement.
3. No remote exporter configured; `npx tsc --noEmit` passes.
