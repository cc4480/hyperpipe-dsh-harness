# A2UI integration (`@openuidev/a2ui`)

- **Slot:** `src/openui/a2ui/`
- **Package:** `@openuidev/a2ui` **0.5.0** (subpaths: `@openuidev/a2ui`, `@openuidev/a2ui/react`)
- **Source of truth:** `/home/celos/openui-standalone/packages/a2ui` (README, `package.json`, `src/*`, `dist/*.d.mts`)
- **Target app:** `/home/celos/super-anything/ui` (Next.js 16, React 19.3.1, `@openuidev/react-lang` 1.3.0, `zod` 4.6.7)

## Verdict

**BLOCKED: dependency not installed.** `@openuidev/a2ui` is applicable to this app (it is a
framework-neutral A2UI v1.0 client plus a React adapter that renders through
`@openuidev/react-lang`, exactly the stack this app already uses), but it is **not present in
`ui/node_modules`** and no installs are allowed in this wave.

Installation check (evidence):

```
ui/node_modules/@openuidev/  ->  cli devtools intelligent-ui-library lang-core
                                observability react-components react-headless
                                react-lang react-ui
@openuidev/a2ui             ->  NOT INSTALLED
zod                         ->  installed (4.6.7)     peer: catalog (satisfied)
react                       ->  installed (19.3.1)    peer: catalog (satisfied)
@openuidev/react-lang       ->  installed (1.3.0)     peer: >=1.0.0 <2.0.0 (satisfied)
```

Unlike a UI-only package, `@openuidev/a2ui` is a protocol adapter: without it installed there
is nothing to import, and a module placed in this slot would break `next build`
(`tsconfig.json` includes `**/*.tsx`). So this slot deliberately contains only this document.

## What the package provides

Two entry points:

| Entry | Contents |
| --- | --- |
| `@openuidev/a2ui` | `createA2UIClient` / `A2UIClient`, Zod schemas (`agentToRendererMessageSchema`, `rendererToAgentMessageSchema`, ...), runtime validation, JSON-pointer data-model helpers, all protocol types |
| `@openuidev/a2ui/react` | `A2UIRenderer` + `A2UIRendererProps` (subscribes to one surface, delegates parsing/rendering to `@openuidev/react-lang`) |

The client owns the A2UI v1.0 surface lifecycle (`createSurface`, `updateComponents`,
`updateDataModel`, `deleteSurface`), action dispatch, agent function RPC
(`callAgentFunction` / `agentFunctionResponse`), and protocol errors. In this profile a
component list is an array of **complete OpenUI Lang statements**, so the app's existing
`library` from `src/lib/library.ts` is the component catalog the renderer needs.

## Exact wiring plan

### 1. Install (needs approval; not done in this wave)

```bash
cd /home/celos/super-anything/ui
npm install @openuidev/a2ui@^0.5.0
```

`zod`, `react` and `@openuidev/react-lang` peers are already satisfied. `@openuidev/a2ui`
depends on `@openuidev/lang-core` (`workspace:^` in the repo); the app already has
`lang-core` 1.3.0, which should dedupe to one copy. If npm nests a second `lang-core`, TS
will report nominal `LibraryJSONSchema` incompatibilities between the copies - align the
versions if that happens (see Caveats).

### 2. Create `src/openui/a2ui/index.tsx`

This module imports the package and exposes a client factory, a stream consumer and the
surface component for the app to mount later:

```tsx
"use client";

/**
 * A2UI v1.0 adapter for Anything OpenUI Studio.
 *
 * Package: @openuidev/a2ui 0.5.0  (client: "@openuidev/a2ui", React: "@openuidev/a2ui/react")
 * Slot:    src/openui/a2ui/
 */

import {
  createA2UIClient,
  type A2UIClient,
  type A2UIClientOptions,
  type AgentToRendererMessage,
  type ProcessResult,
  type RendererMetadata,
  type RendererToAgentMessage,
} from "@openuidev/a2ui";
import { A2UIRenderer, type A2UIRendererProps } from "@openuidev/a2ui/react";
import { library } from "@/lib/library";
import type { ReactElement } from "react";

export { A2UIRenderer };
export type { A2UIRendererProps };

/** Catalog id this renderer advertises; an A2UI agent must use the same catalogId. */
export const A2UI_CATALOG_ID = "com.superanything:openui";

/** Default surface id for the studio's A2UI pane. */
export const A2UI_SURFACE_ID = "main";

/** Agent-side endpoint for A2UI protocol traffic (renderer -> agent). */
export interface A2UITransport {
  /** Send one renderer -> agent envelope (action, function call/response, error). */
  send(message: RendererToAgentMessage, metadata: RendererMetadata): void | Promise<void>;
}

export interface StudioA2UIClientOptions {
  transport?: A2UITransport;
  /** Component schema; defaults to the studio library (`src/lib/library.ts`). */
  schema?: A2UIClientOptions["schema"];
  /** Renderer functions the agent may invoke with callRendererFunction. */
  functions?: A2UIClientOptions["functions"];
  /** Root component name; defaults to `library.root` ("Col"). */
  rootName?: string;
  /** Id source for functionCallId; defaults to crypto.randomUUID. */
  createId?: () => string;
}

/** Create an A2UI v1.0 client wired to the studio's OpenUI component library. */
export function createStudioA2UIClient(options: StudioA2UIClientOptions = {}): A2UIClient {
  return createA2UIClient({
    schema: options.schema ?? library.toJSONSchema(),
    rootName: options.rootName ?? library.root,
    functions: options.functions,
    createId: options.createId,
    rendererCapabilities: {
      "v1.0": { supportedCatalogIds: [A2UI_CATALOG_ID] },
    },
    onMessage: (message, metadata) => {
      void options.transport?.send(message, metadata);
    },
  });
}

/** Feed one agent -> renderer envelope through the client (validates, merges, notifies). */
export function processA2UIMessage(
  client: A2UIClient,
  message: AgentToRendererMessage,
): Promise<ProcessResult> {
  return client.process(message);
}

/**
 * Consume an NDJSON stream of A2UI envelopes (one JSON message per line) and process
 * them in order. Returns one ProcessResult per envelope.
 */
export async function consumeA2UIStream(
  client: A2UIClient,
  stream: ReadableStream<Uint8Array>,
): Promise<ProcessResult[]> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  const results: ProcessResult[] = [];
  let buffer = "";

  const processLine = async (line: string) => {
    const trimmed = line.trim();
    if (trimmed) results.push(await client.process(JSON.parse(trimmed)));
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) await processLine(line);
  }
  buffer += decoder.decode();
  await processLine(buffer);
  return results;
}

export interface StudioA2UISurfaceProps
  extends Omit<A2UIRendererProps, "client" | "library" | "surfaceId"> {
  client: A2UIClient;
  surfaceId?: string;
}

/** Render one A2UI surface with the studio library. Mount inside a client component. */
export function StudioA2UISurface({
  client,
  surfaceId = A2UI_SURFACE_ID,
  ...props
}: StudioA2UISurfaceProps): ReactElement | null {
  return <A2UIRenderer client={client} surfaceId={surfaceId} library={library} {...props} />;
}
```

### 3. Transport (the part the app still has to build)

The A2UI client is framework-neutral; it does not own the network. The app's existing chat
transport (`src/app/api/chat/route.ts` -> LangGraph `text/event-stream` of OpenUI Lang text)
is not A2UI-shaped, so one of these is needed:

- **Wrap the existing output (smallest change):** a route converts agent text into A2UI
  envelopes - one `createSurface` (`surfaceId: "main"`, `catalogId: A2UI_CATALOG_ID`), then
  `updateComponents` whose `components` array is the agent's OpenUI Lang statements.
  `A2UIClient.process()` validates and merges each envelope.
- **Native A2UI agent route:** a new `/api/a2ui` endpoint that streams NDJSON envelopes
  (`consumeA2UIStream` above reads exactly that) and accepts renderer -> agent envelopes
  from `A2UITransport.send`. Actions can be forwarded to the current LangGraph agent as a
  chat message (`{ type: "human", content: ... }`), matching the body `/api/chat` accepts.

Inbound envelopes look like this (the app's `library` renders the statements):

```json
{ "version": "v1.0", "createSurface": { "surfaceId": "main", "catalogId": "com.superanything:openui" } }
{ "version": "v1.0", "updateComponents": { "surfaceId": "main", "components": ["root = Col([title])", "title = Title(\"Hello\")"] } }
```

### 4. Mount

No existing file was edited (concurrent wave owns `page.tsx`). To mount later:

1. In a client component (e.g. a new `src/components/a2ui/A2UIPane.tsx` with `"use client"`),
   create the client once (`useState(() => createStudioA2UIClient({ transport }))`), feed
   envelopes with `consumeA2UIStream(client, response.body)`, and render
   `<StudioA2UISurface client={client} isStreaming={streaming} />`.
2. Render that pane where it should appear - as an `AgentInterface` child slot in
   `src/app/page.tsx`, or as a panel registered in `PanelHost`.
3. Keep the `A2UIClient` instance stable across renders; `A2UIRenderer` subscribes to it via
   `useSyncExternalStore`.

`A2UIRenderer` uses React hooks and `window` (in the `@OpenUrl` handler), and the package has
no `"use client"` banner, so every importing module must be a client component.

## Caveats

- **Version skew:** the app has `@openuidev/react-lang` 1.3.0 and `@openuidev/lang-core`
  1.3.0; the checked-out a2ui dist was built against the workspace's 1.2.0. The peer range
  (`>=1.0.0 <2.0.0`) covers 1.3.0, and a single deduped `lang-core` copy avoids nominal type
  conflicts (verified: the adapter code typechecks against the 0.5.0 dist when both sides
  share one `lang-core`; with two copies TS flags `LibraryJSONSchema` incompatibility).
- **Zod:** the package imports `zod/v4`; the app's zod 4.6.7 satisfies it.
- **Catalog id:** the agent's `catalogId` must match `A2UI_CATALOG_ID`
  (`com.superanything:openui`) or the client rejects `createSurface` with
  `UNSUPPORTED_CATALOG`. Rename freely as long as both sides agree.

## Verification performed

- Read `package.json`, `README.md`, `src/index.ts`, `src/react.ts`, `src/Renderer.tsx`,
  `src/client.ts`, `src/types.ts`, `src/protocol-schema.ts` and the built `dist/*.d.mts`.
- Type-checked the adapter module above in a scratch project
  (`/tmp/opencode/a2ui-check`) against the real 0.5.0 `dist/index.d.mts` and
  `dist/react.d.mts` with the app's TypeScript 5.9.3: **no errors**.
- Could not run it inside the app: `@openuidev/a2ui` is absent from `ui/node_modules`.

---

**Status:** BLOCKED - dependency not installed (`@openuidev/a2ui` missing from `ui/node_modules`; no installs allowed).

**Files:** `src/openui/a2ui/INTEGRATION.md` (this document). No code module was added because it cannot compile without the package and would break `next build`.

**What the app needs to do to mount it:** `npm install @openuidev/a2ui@^0.5.0`, add `src/openui/a2ui/index.tsx` (code above), provide an A2UI transport (NDJSON envelopes in, renderer envelopes out), and render `<StudioA2UISurface client={client} />` from a client component.

**Summary:**
1. `@openuidev/a2ui` 0.5.0 is a React 19 / zod 4 / react-lang 1.x-compatible A2UI v1.0 client plus renderer, so it applies to this app directly.
2. It is not installed in `ui/node_modules`, and this wave may not install packages, so the slot is BLOCKED with the full wiring plan above.
3. Once installed, the adapter is a single client module reusing `src/lib/library.ts` and an NDJSON transport to the agent.
