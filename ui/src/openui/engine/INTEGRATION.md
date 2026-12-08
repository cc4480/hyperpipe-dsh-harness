# @oui/engine - integration

- Slot: `src/openui/engine/` (owned exclusively by this task)
- Package: **`@oui/engine`** v0.0.0 (`"private": true`) - source:
  `/home/celos/openui-standalone/packages/oui-engine`
- Target app: `/home/celos/super-anything/ui` (Next.js 16 + React 19.3, `@openuidev/react-ui` 0.20.3 installed)

> Naming note: the wave brief calls this package `@openuidev/oui-engine`, but no package by
> that name exists. The real package is `@oui/engine` (see `packages/oui-engine/package.json`
> and `planning/2026-12-04-oui-master-blueprint.md`). This document uses the real name.

## What the package is

The server-side runtime of the standalone OpenUI agent ("one TypeScript engine compiled into
one native binary with Bun", per the blueprint). It is **not** a React/UI package - it has no
components, hooks or browser entry. Modules under `src/`:

| Module | Purpose |
| --- | --- |
| `config/paths.ts` | `resolvePaths(env, platform, home)` -> XDG/macOS config+data dirs, workspace dir, SQLite DB path, engagements dir, scope-audit path, skills dir. Honors `OUI_WORKSPACE`, `XDG_CONFIG_HOME`, `XDG_DATA_HOME`. |
| `config/config.ts` | `loadConfig` / `saveConfig` - zod-validated `config.json` (MCP sources, per-source policy, unsandboxed list). Written atomically with mode `0600`. |
| `scope/*` | Fail-closed permission gate: `createScopeGate({ dir, auditFile })`, `matchTarget`, `importEngagements`, `NETWORK_BINARIES`, `READ_DEFAULTS`, `TARGETED_DEFAULTS`. Every decision is appended to the audit JSONL; an audit failure denies the call. |
| `store/*` | `openNodeSqlite(file)` over **`node:sqlite` `DatabaseSync`**, `migrate(db)`, `createRunStore(db)` (run + tool-call history, statuses `running/ok/type_error/error/timeout/limit`). |
| `tools/*` | `ToolRegistry` (register tool sources, refresh/list/call/close), name sanitization, `ToolDescriptor`/`ToolSource`/`CallContext` types. |
| `codemode/*` | QuickJS sandbox (`quickjs-emscripten-core` + asyncify WASM), limits, TS type-checking with embedded TS libs, declarations, search. **Not exported from the package entry point** - internal only. |

Public surface (`src/index.ts`): `loadConfig`, `saveConfig`, `resolvePaths`, `OUI_NAME`,
`importEngagements`, `createScopeGate`, `matchTarget`, `NETWORK_BINARIES`, `READ_DEFAULTS`,
`TARGETED_DEFAULTS`, `migrate`, `createRunStore`, `openNodeSqlite`, `flatName`, `sanitizeName`,
`ToolRegistry`, plus the types `Diagnostic`, `McpSourceConfig`, `OuiConfig`, `SourcePolicy`,
`OuiPaths`, `Engagement`, `ScopeCall`, `ScopeDecision`, `ScopeGate`, `ScopeKind`, `CallRecord`,
`RunRecord`, `RunStatus`, `RunStore`, `SqlDatabase`, `SqlStatement`, `SqlValue`, `CallContext`,
`JsonSchema`, `RegistryProblem`, `ToolDescriptor`, `ToolSource`.

## Runtime and compatibility

- `"type": "module"`, **TypeScript source only** (`main`/`types`/`exports` all point at
  `src/index.ts`; there is no `dist/`). A consumer must transpile TS from `node_modules`
  (Next: `transpilePackages`).
- `engines.node >= 22.12.0`; uses `node:sqlite`, `node:fs`/`node:fs/promises`, `node:path`.
  This machine runs Node v22.23.5, where `node:sqlite` loads (experimental warning only;
  verified locally). It is server/Node-only - never import it from a client component.
- Dependencies: `quickjs-emscripten-core@0.32.0`,
  `@jitl/quickjs-singlefile-mjs-release-asyncify@0.32.0`, `typescript@catalog`,
  `zod@catalog`. The app already has `zod` 4.6.7 and `typescript` 5.9.3 (compatible with the
  catalog ranges `^3.25.0 || ^4.0.0` and `^5.9.3`); the two QuickJS packages are not present.
- Suitable mount points in this app: Next route handlers / server actions / server-only lib
  code (the standalone server runs under Electron), or the Electron main process (which is
  CommonJS today, so it would need a dynamic `import()`).

## Installation check

Evidence gathered in `/home/celos/super-anything/ui`:

- `node_modules/@openuidev/` contains only `cli`, `devtools`, `intelligent-ui-library`,
  `lang-core`, `observability`, `react-components`, `react-headless`, `react-lang`,
  `react-ui` - no engine.
- There is no `node_modules/@oui` scope at all; a `find node_modules -maxdepth 4 -name '*oui*'`
  returns nothing.
- `package.json` does not list it (dependencies or devDependencies) and
  `grep 'oui-engine' package-lock.json` returns 0 hits.
- No installed `@openuidev/*` package bundles it (no `createRunStore`/`resolvePaths` symbols
  in `node_modules/@openuidev`).

Because the package is absent, an `index.ts` that imports it could not be written or
type-checked (`npx tsc --noEmit` would fail on an unresolved module), so this slot contains
documentation only.

## BLOCKED: dependency not installed

```text
BLOCKED: dependency not installed (@oui/engine is not in ui/node_modules)
```

## Exact wiring plan (for whoever can install)

1. **Install** (from `/home/celos/super-anything/ui`; not done in this wave):

   ```bash
   npm install "@oui/engine@file:../../openui-standalone/packages/oui-engine"
   ```

   This links the local package and pulls its two QuickJS dependencies from the registry;
   `zod` and `typescript` dedupe against the app's existing copies. Nothing needs publishing
   (`private: true` only blocks registry publishing).

2. **Next config** (`next.config.ts` - owned by the other wave, do not edit from this slot):

   ```ts
   const nextConfig: NextConfig = {
     output: "standalone",
     transpilePackages: ["@oui/engine"], // package ships raw .ts
     serverExternalPackages: [
       "@modelcontextprotocol/sdk",
       "quickjs-emscripten-core",
       "@jitl/quickjs-singlefile-mjs-release-asyncify",
     ],
     // ...
   };
   ```

   `transpilePackages` is required because the entry point is `src/index.ts`.
   Externalizing the QuickJS packages keeps the large asyncify WASM module out of the
   server bundle; `node:sqlite` is a builtin and is externalized automatically.

3. **Server-only singleton** (new file, e.g. `src/lib/engine/server.ts`):

   ```ts
   import "server-only";
   import os from "node:os";
   import {
     createRunStore,
     createScopeGate,
     loadConfig,
     openNodeSqlite,
     resolvePaths,
     ToolRegistry,
     type OuiConfig,
     type OuiPaths,
     type RunStore,
     type ScopeGate,
     type SqlDatabase,
   } from "@oui/engine";

   export interface Engine {
     paths: OuiPaths;
     config: OuiConfig;
     db: SqlDatabase;
     runs: RunStore;
     tools: ToolRegistry;
     scope: ScopeGate;
     close(): void;
   }

   let engine: Promise<Engine> | undefined;

   export function getEngine(): Promise<Engine> {
     engine ??= createEngine();
     return engine;
   }

   async function createEngine(): Promise<Engine> {
     const paths = resolvePaths(process.env, process.platform, os.homedir());
     const config = await loadConfig(paths);
     const db = openNodeSqlite(paths.db);
     return {
       paths,
       config,
       db,
       runs: createRunStore(db), // migrates the schema on first use
       tools: new ToolRegistry(),
       scope: createScopeGate({ dir: paths.engagements, auditFile: paths.scopeAudit }),
       close: () => db.close(),
     };
   }
   ```

4. **Scope check before any network-reaching tool call**:

   ```ts
   const decision = (await getEngine()).scope.check({
     path: "mcp.github.create_issue",
     kind: "targeted",
     targets: ["https://api.github.com"],
     network: true,
   });
   if (!decision.allowed) throw new Error(decision.reason);
   // decision.engagement identifies the active engagement
   ```

5. **Mount a route** (e.g. `src/app/api/engine/runs/route.ts`):

   ```ts
   import { NextResponse } from "next/server";
   import { getEngine } from "@/lib/engine/server";

   export async function GET() {
     const { runs } = await getEngine();
     return NextResponse.json(runs.list(20));
   }
   ```

6. **Paths/secrets**: `resolvePaths` defaults to `~/.config/oui` + `~/.local/share/oui`
   (`~/Library/Application Support/oui` on macOS) and `~/OpenUI Workspace`. In the Electron
   app set `OUI_WORKSPACE` and/or `XDG_CONFIG_HOME`/`XDG_DATA_HOME` before resolving, or pass a
   custom env object. `config.json` can contain MCP env/header secrets - it is written `0600`
   and must never be served to the client; keep the SQLite DB and audit log outside `public/`.

## Caveats

- `node:sqlite` is experimental (warning on load). Electron's bundled Node may differ from the
  system Node - check `process.versions.node` in the deployed server before relying on it.
- `codemode` (QuickJS sandbox + TS type-checker) is not re-exported by the package entry, and
  the exports map only exposes `"."`, so the app cannot deep-import it without an upstream
  export change.
- The package is ESM-only; the current Electron main (`electron/main.cjs`) is CommonJS and
  would need `await import("@oui/engine")`.

## Verification

No TypeScript was added in this slot (nothing to type-check). After installation, verify with
`npx tsc --noEmit` in `/home/celos/super-anything/ui`, then `npm run build` and a request to the
mounted route.

---

**Status:** BLOCKED - dependency not installed (no installs allowed in this wave)

**Files:**
- `src/openui/engine/INTEGRATION.md` (this file)

**What the app needs to do to mount it:** install `@oui/engine` from
`file:../../openui-standalone/packages/oui-engine`, add it to `transpilePackages` (and the
QuickJS deps to `serverExternalPackages`), then import it only from server code via the
`getEngine()` singleton above and route the scope gate in front of tool calls.

**Summary:**
1. `@oui/engine` is a Node-only TS-source runtime (paths/config, SQLite run store, scope gate, tool registry, internal QuickJS code mode) - server-side applicable, no React surface.
2. It is not in `ui/node_modules`, `package.json` or the lockfile, so no import module could be written or type-checked; exact wiring is documented above instead.
3. BLOCKED on installation; `zod`/`typescript` are already satisfied, only the two QuickJS packages would be new.
