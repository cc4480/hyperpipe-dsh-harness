# @openuidev/server - integration plan

Verdict: **APPLICABLE** to this Next.js app (it has Node-runtime API routes), but **BLOCKED: dependency not installed** (`@openuidev/server` is absent from `ui/node_modules` and from `ui/package.json`; installing packages is not allowed in this wave).

## What the package is

- `@openuidev/server` **0.6.1** - "Server utilities for OpenUI & OpenUI Gateway" (`/home/celos/openui-standalone/packages/server`).
- `type: module`, dual ESM/CJS build, `engines.node >= 18`, main entry `dist/index.mjs` / `dist/index.cjs`.
- Subpath exports: `.`, `./openai`, `./vercel`, `./langgraph`.
- Runtime dependency: `@openuidev/lang-core` (`workspace:^` in the monorepo; only external import in `dist/index.mjs` is `generateSystemPrompt` from `@openuidev/lang-core`).
- Optional peers (all `peerDependenciesMeta.optional: true`):
  - `@langchain/core ^1.2.3` - types for `openui.langgraph.conversations`
  - `openai >=6.0.0` - types for `openui.chat` / Chat Completions autofix
  - `ai >=5.0.0` - only for the Vercel AI SDK autofix (`openui.ai`, `./vercel`)
  - `@modelcontextprotocol/sdk >=1.32.0 <2` - only for MCP tools in dashboards
- API surface (main entry): `OpenUIClient` (reads `THESYS_API_KEY`), `AutofixError`, `OpenUIApiError`, `ToolExecutionError`, plus types. Client members: `artifacts`, `conversations`, `chat.conversations`, `chat.createAutofix({ library })`, `langgraph.conversations`, `ai.createAutofix({ library })`, `defineDashboard()`, `createFrontendToken()`.

## Evidence from the target app

| Fact | Value |
| --- | --- |
| App | `/home/celos/super-anything/ui`, Next.js `^16.5.1`, React `19.3.1`, `output: "standalone"` |
| Server routes | `src/app/api/**/route.ts` with `export const runtime = "nodejs"` (e.g. `src/app/api/chat/route.ts`) |
| Agent backend | LangGraph (`createAgent` + `@langchain/langgraph`, `src/agent.ts`), streamed as `text/event-stream` |
| Frontend stream adapter | `langGraphAdapter()` / `langGraphMessageFormat` from `@openuidev/react-ui` (`src/app/page.tsx`) |
| Generated library spec | `src/generated/spec.json` - has `root`, 56 `components`, `schema`, `promptOptions` (satisfies `CreateAutofixParams.library = LibrarySpec & { schema: LibraryJSONSchema }`) |
| Installed peers | `openai 7.69.0` ✅ (`>=6`), `@langchain/core 1.5.2` ✅ (`^1.2.3`), `@openuidev/lang-core 1.3.0` ✅ (satisfies the published `^1.x` range) |
| Missing peers | `ai` ❌, `@modelcontextprotocol/sdk` ❌ (both optional; only needed for the Vercel-AI path / MCP dashboard tools) |
| Missing package | `@openuidev/server` ❌ - not in `node_modules`, not in `package.json` |
| Cloud credential | `THESYS_API_KEY` is not configured anywhere in the app (`.env.example`/`.env.local`/`src`) |

## Wiring plan (once installation is approved)

### 1. Install

From `/home/celos/super-anything/ui`:

```bash
npm install @openuidev/server
```

No other install is required for the Chat Completions/LangGraph paths (`openai` and `@langchain/core` are already present). Add `ai` only if the app moves to the Vercel AI SDK adapter. After install, verify a single copy of lang-core: `npm ls @openuidev/lang-core` (must not nest a second copy, or `LibrarySpec` types will mismatch).

### 2. Configure the API key (server only)

`.env.local` (never `NEXT_PUBLIC_`-prefixed):

```bash
THESYS_API_KEY=<your OpenUI Cloud key>
```

The client reads it lazily per request, so importing the module never throws.

### 3. Shared server module

`src/lib/openui-server.ts`:

```ts
import { OpenUIClient } from "@openuidev/server";
import type { LibraryJSONSchema, LibrarySpec } from "@openuidev/lang-core";
import spec from "@/generated/spec.json";

// spec.json is the same library the renderer uses; autofix needs its `schema`.
const library = spec as unknown as LibrarySpec & { schema: LibraryJSONSchema };

export const openui = new OpenUIClient(); // reads THESYS_API_KEY
export const autofix = openui.chat.createAutofix({ library });
```

### 4. Autofix endpoint

`src/app/api/openui/autofix/route.ts`:

```ts
import { AutofixError } from "@openuidev/server";
import { autofix } from "@/lib/openui-server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { generation, messages } = (await request.json()) as {
    generation: string;
    messages?: Parameters<typeof autofix.fix>[0]["messages"];
  };
  try {
    const result = await autofix.fix({ generation, messages, signal: request.signal });
    return Response.json(result); // status: already_valid | fixed | fix_failed
  } catch (err) {
    const code = err instanceof AutofixError ? err.code : "unknown";
    return Response.json({ error: String(err), code }, { status: 502 });
  }
}
```

Call it after a turn completes (e.g. from the chat client or before `ThreadPersistence` saves the assistant message) and persist `result.content`, not re-joined deltas.

### 5. Stream wrapping caveat (why no `autofix.stream` yet)

`AutofixStream.protocol` only supports `"openai-chat-completions" | "vercel-ai"`. The app's `/api/chat` streams LangGraph message events consumed by `langGraphAdapter()`, so it matches neither protocol. Use `fix()` on completed text now; wrap with `autofix.stream(...).toResponse()` only if the LLM call moves to OpenAI Chat Completions (`openAIAdapter()` on the frontend) or the Vercel AI SDK (`ai` package + `useChat`).

### 6. Optional mounts

- Conversation history in OpenUI Cloud - the app is LangGraph-based, so `openui.langgraph.conversations.items.create(threadId, messages)` / `.items.list(threadId)` fit. This duplicates the app's own `/api/threads` store, so only do it if cloud threads are wanted.
- Frontend token endpoint - `openui.createFrontendToken({ userId })` if the browser ever reads cloud artifacts.
- `openui.artifacts` / `defineDashboard()` - not needed by this app today.

### 7. Verify

```bash
npx tsc --noEmit
npm run build          # standalone output must trace the new dependency
npm run dev            # restart, then POST /api/openui/autofix
```

## Why BLOCKED rather than NOT-APPLICABLE

The package targets the Node.js server runtime, and this app has Node-runtime routes where it fits; it is simply not installed and this wave forbids installs. It is not a React/browser package, so it must never be imported from a client component (`"use client"`) - server modules/routes only.

---

## Status

- **Status:** BLOCKED - dependency not installed
- **Files:** `src/openui/server/INTEGRATION.md` (this file; no code module was written because the package is absent and `tsc --noEmit` would fail without it)
- **What the app needs to do to mount it:** run `npm install @openuidev/server`, add `THESYS_API_KEY` to `.env.local`, create `src/lib/openui-server.ts` and `src/app/api/openui/autofix/route.ts` as above, then restart and run `npx tsc --noEmit`.
- **Summary (3 lines):**
  1. `@openuidev/server@0.6.1` is a Node-only OpenUI Cloud/Gateway utility package (autofix, conversations, dashboards, frontend tokens) with all heavy peers optional.
  2. The app is applicable: Next 16 Node API routes, LangGraph backend, and a generated `spec.json` that already contains the `schema` autofix requires.
  3. It cannot be integrated now because `@openuidev/server` is not installed and installs are disallowed - BLOCKED pending approval.
