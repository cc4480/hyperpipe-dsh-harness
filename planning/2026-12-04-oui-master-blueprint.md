# `oui` Master Blueprint: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development
> (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `oui`, a standalone engine that turns local binaries and MCP servers into a typed,
sandboxed codemode layer, keeps working code as skills, and puts OpenUI's generated interfaces on
top, with nothing else running and no calls to Thesys.

**Architecture:** One TypeScript engine (`packages/oui-engine`) compiled into one native binary
(`apps/oui`) with Bun. It's reached three ways: `oui mcp` (for Claude Code), the `oui` CLI, and a
Tauri desktop app (`apps/oui-desktop`) that runs the engine as a sidecar over stdio. Thesys's
packages stay unedited. A local stand-in answers the `/v1` requests they make, so their dashboard,
artifact and Autofix code runs and keeps updating.

**Tech Stack:**

- TypeScript (strict, the repo's `tsconfig.json`), Node 22 for tests, Bun ≥ 1.2 for the compiled
  binary.
- vitest `^4.1.12`, zod (repo catalog), `@modelcontextprotocol/sdk` `^1.32.2`.
- QuickJS (`quickjs-emscripten-core` with the `@jitl/quickjs-singlefile-mjs-release-asyncify`
  variant), the `typescript` compiler API (repo catalog `^5.9.3`).
- SQLite (`node:sqlite` in tests, `bun:sqlite` in the binary), bubblewrap (`bwrap`).
- Tauri 2. The AI SDK (`ai` `^7`) with an OpenAI-compatible provider. llama.cpp `llama-server`.

**Spec:** `planning/2026-12-04-standalone-app-design.md` (read it first; this plan argues from it).

## How this blueprint is organised

The spec covers six subsystems that each ship working software on their own, so this blueprint has
three parts:

- **Part A:** the master map of all six milestones, with what each one delivers, its exit test,
  what it depends on, and the interfaces it hands to later milestones.
- **Part B:** the shared interfaces every milestone builds on. These are fixed here so milestones
  can be planned separately without drifting.
- **Part C:** Milestone 1 as bite-sized TDD tasks, ready to execute.

Milestones 2–6 each get their own detailed plan (`planning/YYYY-MM-DD-oui-m<N>-<name>.md`) when
they start. Writing them now would mean guessing at things Milestone 1 will settle, such as the
cost of a type-check and how QuickJS behaves with real tools.

## Global Constraints

- **Never edit Thesys's code.** New code goes only in `packages/oui-engine/`, `apps/oui/`,
  `apps/oui-desktop/` and `planning/`. The single permitted edit to a Thesys file is adding
  `"apps/*"` to `pnpm-workspace.yaml`.
- **Record every unavoidable edit** to a Thesys file in `planning/upstream-patches.md`. That
  includes the security fixes already on `main` (`c168875`…`5ce165c`).
- **Never write to `docs/`.** It's Thesys's docs site.
- **No branches, no worktrees.** Commit on `main`, the user's rule.
- **`main` has its own history.** It was re-rooted on `bfa9479`, whose tree equals Thesys's
  `54e8cac`.
  - `origin` is the user's `github.com/cc4480/openui-standalone`; `upstream` is Thesys.
  - Never `git pull upstream` and never merge Thesys's history. Thesys's updates come only through
    `apps/oui/scripts/sync-upstream.mjs` (Task 15).
- **CI files:** new workflows may be added only as `.github/workflows/oui-*.yml`.
- **Toolchain:** Node `^20.19.0 || >=22.12.0` (repo `engines`); pnpm `10.33.0`.
- **Telemetry stays off.** Every script, test run and build sets `OPENUI_TELEMETRY_DISABLED=1` and
  `DO_NOT_TRACK=1`, which are lang-core's opt-outs.
- **No network** except to endpoints the user configured: model endpoints, and MCP servers whose
  transport is `streamable-http`. No `*.thesys.dev`, no PostHog, no CDNs.
- **Binaries:**
  - argv arrays only, never a shell, with stdin set to `/dev/null`;
  - on Linux every binary runs under `bwrap`;
  - a binary with no sandbox available is refused unless its name is in config `unsandboxed`.
- **Codemode limits** (from `packages/server/src/interpreter/execute.ts` and the user's gateway):
  - run time `60_000` ms;
  - `256` tool calls per run;
  - `8` rounds (for `/v1/app/execute`, from Milestone 3);
  - result cap `65_536` characters;
  - QuickJS memory cap `256 * 1024 * 1024` bytes.
- **Binary defaults** (from the user's `binbridge`): timeout `120_000` ms, output cap `12_000`
  characters per stream.
- **Workspace:** the default is `~/OpenUI Workspace`, overridden by the environment variable
  `OUI_WORKSPACE` or config `workspace`.
- **Allowed folders** are the workspace, plus MCP client roots, plus config `folders`. Every path a
  tool touches must be inside one of them.
- **Scope gate:** fail-closed, using the user's engagement format.
  - A network-targeting call without a covering, unexpired engagement is denied.
  - Neither policy `allow` nor _Always allow_ overrides it.
  - Every decision is appended to `<data>/scope-audit.jsonl`.
- **Package names:** new packages are `@oui/engine` (`packages/oui-engine`), `@oui/cli`
  (`apps/oui`) and `@oui/desktop` (`apps/oui-desktop`), all `"private": true`. `oui` is a
  placeholder name, so keep it in one constant (`OUI_NAME` in `packages/oui-engine/src/name.ts`).
- **Package conventions:** follow `packages/observability`: `"type": "module"`, a `tsconfig.json`
  extending `../../tsconfig.json` with `moduleResolution: "bundler"`, a `tsconfig.test.json`, a
  copied `eslint.config.cjs`, and a `ci` script running lint, format and tests.

## Review Focus

These are inputs the spec implies but no feature test naturally covers, most likely to bite first.
Each one has its test in the owning task.

1. **A binary that waits on stdin or floods output** (for example `ffmpeg` with no `-y` asking to
   overwrite, or `yes`). Expected: it never hangs, stdin is `/dev/null`, output is capped with
   `truncated: true`, and on timeout the whole process group is killed. Pinned in Task 10.
2. **A path that escapes the allowed folders** through `..`, an absolute path, or a symlink inside
   an allowed folder pointing at `~/.ssh`. Expected: refused with `PathNotAllowedError` before
   anything runs. Pinned in Task 9.
3. **Model code that never ends, allocates without limit, or returns a huge value.** Expected:
   `timeout` or `limit` status within the time cap plus 1 s, and an oversized value is replaced by
   a truncated preview. Pinned in Task 7.
4. **An MCP server that fails to start or dies mid-session.** Expected: other sources keep working,
   the dead one is reported as unavailable, and the next call restarts it once. Pinned in Task 12.
5. **Imported configs with unknown `${VARS}`, disabled entries, or other platforms.** Expected: the
   import never throws, and each skipped entry is listed with its reason. Pinned in Tasks 11 and 12.

---

## Part A: Milestone map

| #   | Milestone                             | Size            | Depends on | Exit test (what "done" means)                                                                                                                                                                                                                                                                                                                                                                                   |
| --- | ------------------------------------- | --------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Engine core and `oui mcp`             | large           | (none)     | `oui mcp` is registered in Claude Code. `search` finds tools from the user's imported `upstreams.json` and `binaries.json`. `execute` runs type-checked code that calls a binary under bwrap, on a file in the client's project folder, and an MCP tool. A targeted call without an engagement is denied and audited. `oui run` does the same from a file. The sync script brings in Thesys's 5 pending commits |
| 2   | Durable runs, approvals, skills       | medium          | 1          | A side-effect tool pauses the run for approval (elicitation in MCP, a prompt in `oui run`), then replays and finishes. `save_skill` turns a run into a skill folder that `search` finds and `oui skills test` replays                                                                                                                                                                                           |
| 3   | Models, stand-in, Autofix, dashboards | large           | 1, 2       | The contract tests (Thesys's `packages/server` and `react-headless/cloud` clients against the engine) pass. A dashboard builds from a prompt using local tools. The `oui eval` dashboard and codemode sets run against one hosted model                                                                                                                                                                         |
| 4   | Desktop app                           | medium to large | 3          | The Tauri app opens with the engine as its sidecar and no ports open. Chat renders OpenUI, runs codemode, asks for approvals, shows file cards, builds a dashboard, and saves a skill                                                                                                                                                                                                                           |
| 5   | Local model                           | medium          | 3          | With the network off, the `local` endpoint downloads (after confirmation), starts `llama-server` on `127.0.0.1` with a key, and passes the eval sets above the threshold set in Milestone 3                                                                                                                                                                                                                     |
| 6   | Packaging and checks                  | small to medium | 4, 5       | AppImage, .deb and .dmg build. `oui check offline` passes in hosted and local modes. The macOS `sandbox-exec` profile passes the same binary tests as bwrap                                                                                                                                                                                                                                                     |

### Open questions that can change Milestones 3 to 5

Only the user can answer these. Milestones 1 and 2 don't depend on them.

1. **Which UI?** On 2026-12-04 the user grew `examples/app-frameworks/svelte` from 30 to 169 files
   (commit `8f67e2b`): chat, dashboard components, and share, export, diff and provenance routes.
   - If that's the UI they want, Milestone 4 builds the desktop app around it instead of porting
     the React template.
   - Then `svelte-lang`'s lang-core `^0.4` pin and the "React only" non-goal need revisiting.
2. **Which model while building?** Milestone 3's dashboard prompt, Autofix and evals need a model.
   - With a hosted key, Milestone 3 uses it.
   - Without one, Milestone 5 (local model) moves before Milestone 3.

### Milestone 1: Engine core and `oui mcp` (detailed in Part C)

- **Builds:** config and paths, store, tool registry and naming, type declarations, search and
  describe, type-check, QuickJS sandbox, binary interfaces with allowed folders, the bwrap runner,
  binbridge import, MCP host with upstreams import, the scope gate, codemode `execute`, the
  `oui mcp` server with client roots, the CLI, the Bun binary, and the upstream sync script.
- **Hands on:** everything in Part B, sections B1 to B6.

### Milestone 2: Durable runs, approvals, skills

- **Tasks:**
  1. **Policy model.**
     - `allow` / `ask` / `deny`, per tool path and per `source.*` glob.
     - Scopes `once`, `chat`, `always`.
     - Defaults: read-only tools `allow`, everything else `ask`.
  2. **Abort-and-replay.**
     - A call needing approval throws `NeedsApproval` out of the sandbox, and the run is stored as
       `paused`.
     - On replay, recorded calls are matched by `(path, sha256(canonicalJson(args)), occurrence)`,
       so `Promise.all` replays safely.
  3. **Undo.**
     - Interface files and MCP sources may declare `undo` (a command name plus argument mapping).
     - `rollbackRun(runId)` runs the undo steps in reverse, and refuses if any side-effect call
       lacks one.
  4. **Approvals in `oui mcp`.**
     - Use MCP elicitation when the client declares the capability.
     - Otherwise fail the call with `{ error: "needs_approval", tool, how: "oui approve <tool>" }`.
     - Add `oui approve <tool> [--always]`.
  5. **Approvals in `oui run`.** A terminal prompt: `[o]nce / [r]un-wide / [a]lways / [n]o`.
  6. **Skills, save.**
     - `save_skill { runId, name, description, code }`. In MCP mode the client's model writes
       `code`, an `export default async function (args: T): Promise<R>`.
     - The engine type-checks it, writes `SKILL.md`, `skill.ts`, `skill.test.ts` and `fixtures/`
       (the run's calls), and adds it to the registry as a `skill` source.
  7. **Skills, run and test.**
     - Skills execute as codemode code in the sandbox.
     - `oui skills list|test`.
     - A skill whose tools changed shape fails type-check and is marked `stale`.
- **Hands on:**
  - the `Policy` and `ApprovalRequest` types;
  - `RunStore.pause/resume`;
  - the `skill` `ToolSource`.

### Milestone 3: Models, stand-in, Autofix, dashboards

- **Tasks:**
  1. **Model router.**
     - Named endpoints with base URL, models and `passthrough`.
     - `provider/model` routing that strips the prefix unless `passthrough`.
     - A model per task (`chat`, `dashboard`, `autofix`, `interfaces`, `skills`).
     - Keys stored with the OS keychain through binaries: `secret-tool` on Linux, `security` on
       macOS.
  2. **Fetch handler.**
     - `handle(request: Request): Promise<Response>`, a Web-standard router.
     - `oui serve --stdio`: JSON-RPC 2.0 over stdio that carries `{method, path, headers, body}`
       and streams body chunks back as notifications.
  3. **Stand-in routes, with contract tests first.**
     - artifacts (CRUD, list paging, pin, share, `query-results`, stream events);
     - conversations and items;
     - frontend tokens;
     - act-as.

     The contract suite builds `createCloudApi({ fetch: engine.handle, apiKey: "local" })` and runs
     Thesys's own client calls against it.

  4. **Autofix route.** `POST /v1/autofix`.
  5. **`/v1/app/execute`.**
     - Paused-run handles in memory with a 60 s time-to-live.
     - The `tool_calls` / `state` protocol from `execute.ts`.
  6. **Dashboards.**
     - The config block is expanded locally.
     - Tool rounds, then background generation into the artifact, then parse and a single Autofix.
     - The catalog budget switches to search/describe mode.
     - The engine reaches `defineDashboard` through its `mcp` option as an in-process client.
  7. **Chat loop.**
     - AI SDK `streamText` with tools `codemode_search`, `codemode_describe`, `codemode_execute`,
       `save_skill`, plus `dashboards.tools()`.
     - Runs are stored as conversation items.
  8. **Traces.** OpenTelemetry GenAI spans stored in SQLite, with an `oui runs show <id>` view.
  9. **Evals.**
     - `packages/oui-engine/evals/{dashboards,codemode}`: 12 dashboard prompts and 20 codemode
       tasks over sample binaries.
     - `oui eval` writes a scored report to `planning/evals/<date>.md`.
  10. **`oui bin add <path>`.** The model drafts an interface from `--help` and `man`. The user
      reviews it, and it's saved.
- **Hands on:**
  - `engine.handle`;
  - the stdio channel protocol;
  - `ModelRouter`;
  - the eval harness and its threshold.

### Milestone 4: Desktop app

- **Tasks:**
  1. **Tauri 2 shell** with the `oui` sidecar (`externalBin`).
  2. **Renderer channel:** `fetch` over the sidecar's stdio. It's handed to `OpenUICloudProvider`'s
     `fetch` option and to the chat client.
  3. **Renderer port:** `templates/openui-self-hosted`'s chat UI moved from Next.js routes to a
     Vite React app (copied into `apps/oui-desktop`; the template itself stays unedited).
  4. **Screens:** chat, dashboards, skills, tools (sources, interface review), runs and traces,
     settings (endpoints, workspace, approvals).
  5. **Approvals UI and file cards** (open, reveal, save as).
  6. **Content-Security-Policy:** only the app's own scheme and inline content, plus the _Allow web
     content in generated pages_ setting.
  7. **WebKitGTK check.** Render react-ui's component gallery and the chat. If it fails, record the
     reason and switch the shell to Electron. The engine is unchanged.

### Milestone 5: Local model

- **Tasks:**
  1. **`llama-server` lifecycle:** `127.0.0.1`, a random port, `--api-key` from a per-launch
     random 32 bytes, stopped with the engine.
  2. **Model download:** size confirmation, a SHA-256 check, resumable.
  3. **The `local` endpoint** in the router.
  4. **Choose the default model** by the eval threshold from Milestone 3.

### Milestone 6: Packaging and checks

- **Tasks:**
  1. **Builds:** `bun build --compile` for linux-x64, linux-arm64, darwin-arm64; Tauri bundles
     (AppImage, .deb, .dmg, unsigned).
  2. **macOS `sandbox-exec` profile** with the bwrap rules, passing Task 10's tests.
  3. **`oui check offline`:**
     - a stub model endpoint, all other outbound traffic blocked;
     - the chat, codemode, binary, skill, dashboard and Autofix flows;
     - the same in local mode with no network.
  4. **Audit:** `planning/upstream-patches.md` against `git diff` of Thesys paths.

---

## Part B: Shared interfaces (fixed for all milestones)

All of these live in `packages/oui-engine/src` and are exported from `src/index.ts`.

### B1. Paths and config

```ts
// config/paths.ts
export interface OuiPaths {
  config: string; // Linux: $XDG_CONFIG_HOME/oui or ~/.config/oui; macOS: ~/Library/Application Support/oui
  data: string; // Linux: $XDG_DATA_HOME/oui or ~/.local/share/oui; macOS: same as config
  workspace: string;
  binaries: string; // <config>/binaries
  engagements: string; // <config>/engagements
  scopeAudit: string; // <data>/scope-audit.jsonl
  skills: string; // <data>/skills
  db: string; // <data>/oui.db
}
export function resolvePaths(
  env: Record<string, string | undefined>,
  platform: NodeJS.Platform,
  home: string,
): OuiPaths;

// config/config.ts  (zod schema, file <config>/config.json, written with mode 0o600)
export type SourcePolicy = "allow" | "deny"; // "ask" arrives in Milestone 2
export interface McpSourceConfig {
  name: string;
  targets?: Record<string, string[]>; // tool → parameter names that hold a network target (scope gate)
  transport: "stdio" | "streamable-http";
  command?: string;
  args?: string[];
  cwd?: string;
  env?: Record<string, string>;
  url?: string;
  headers?: Record<string, string>;
  enabled: boolean;
  startupTimeoutMs: number; // default 30_000
  toolLoading: "eager" | "on-demand";
  network: boolean; // default false
  readWrite: string[]; // extra rw paths inside bwrap
  sandbox: boolean; // default true; false only by explicit user command
}
export interface OuiConfig {
  version: 1;
  workspace?: string;
  folders: string[]; // extra allowed folders
  mcp: McpSourceConfig[];
  policy: Record<string, SourcePolicy>; // keys: "source.tool" or "source.*"
  unsandboxed: string[]; // binary names allowed to run without a sandbox
}
export function loadConfig(paths: OuiPaths): Promise<OuiConfig>; // missing file → defaults
export function saveConfig(paths: OuiPaths, config: OuiConfig): Promise<void>; // atomic rename
```

### B2. Store

```ts
// store/sql.ts
export type SqlValue = string | number | bigint | null | Uint8Array;
export interface SqlStatement {
  run(...params: SqlValue[]): void;
  get<T>(...params: SqlValue[]): T | undefined;
  all<T>(...params: SqlValue[]): T[];
}
export interface SqlDatabase {
  exec(sql: string): void;
  prepare(sql: string): SqlStatement;
  close(): void;
}
export function openNodeSqlite(file: string): SqlDatabase; // node:sqlite DatabaseSync
// apps/oui/src/bun-sqlite.ts: export function openBunSqlite(file: string): SqlDatabase;

// store/runs.ts
export type RunStatus = "running" | "ok" | "type_error" | "error" | "timeout" | "limit";
export interface CallRecord {
  runId: string;
  seq: number;
  path: string;
  args: unknown;
  result?: unknown;
  error?: string;
  ms: number;
}
export interface RunRecord {
  id: string;
  startedAt: number;
  endedAt?: number;
  code: string;
  status: RunStatus;
  value?: unknown;
  error?: string;
  diagnostics?: Diagnostic[];
  logs: string[];
}
export interface RunStore {
  start(code: string): string; // returns run id (ulid)
  addCall(call: CallRecord): void;
  finish(id: string, outcome: Omit<RunRecord, "id" | "startedAt" | "code">): void;
  get(id: string): (RunRecord & { calls: CallRecord[] }) | undefined;
  list(limit: number, before?: string): RunRecord[];
}
export function createRunStore(db: SqlDatabase): RunStore; // runs migrate(db) first
```

### B3. Tools

```ts
// tools/naming.ts
export function sanitizeName(raw: string): string;
export function flatName(source: string, tool: string): string; // `${source}__${tool}`

// tools/types.ts
export type JsonSchema = Record<string, unknown>;
export interface ToolDescriptor {
  source: string;
  name: string;
  originalName: string;
  path: string; // path = `${source}.${name}`
  description: string;
  inputSchema: JsonSchema;
  outputSchema?: JsonSchema;
  readOnly: boolean;
  sideEffects: boolean;
  network: boolean;
}
export interface CallContext {
  signal: AbortSignal;
  runId: string;
  roots: string[];
} // roots[0] is the primary folder; relative paths resolve against it
export interface ToolSource {
  readonly name: string;
  readonly kind: "binary" | "mcp" | "skill";
  list(): Promise<ToolDescriptor[]>;
  call(tool: string, args: Record<string, unknown>, ctx: CallContext): Promise<unknown>;
  close?(): Promise<void>;
}
export interface RegistryProblem {
  source: string;
  message: string;
}

// tools/registry.ts
export class ToolRegistry {
  add(source: ToolSource): void;
  refresh(): Promise<RegistryProblem[]>; // re-lists every source; a failing source is a problem, not a throw
  list(): ToolDescriptor[];
  get(path: string): ToolDescriptor | undefined;
  call(path: string, args: Record<string, unknown>, ctx: CallContext): Promise<unknown>;
  close(): Promise<void>;
}
```

### B4. Codemode

```ts
// codemode/limits.ts
export interface Limits {
  timeoutMs: number;
  maxCalls: number;
  memoryBytes: number;
  maxResultChars: number;
}
export const DEFAULT_LIMITS: Limits = {
  timeoutMs: 60_000,
  maxCalls: 256,
  memoryBytes: 256 * 1024 * 1024,
  maxResultChars: 65_536,
};

// codemode/typecheck.ts
export interface Diagnostic {
  line: number;
  column: number;
  message: string;
}

// codemode/codemode.ts
export interface SearchHit {
  path: string;
  description: string;
  score: number;
}
export type ExecuteResult = {
  runId: string;
  status: Exclude<RunStatus, "running">;
  value?: unknown;
  diagnostics?: Diagnostic[];
  error?: string;
  logs: string[];
};
export interface Codemode {
  search(query: string, limit?: number): SearchHit[]; // default limit 10
  describe(path: string): { path: string; description: string; declaration: string } | undefined;
  execute(
    code: string,
    options?: { timeoutMs?: number; signal?: AbortSignal },
  ): Promise<ExecuteResult>;
}
```

- **Model code is one async arrow function expression,** `async () => { … }`. The same form is used
  by the user's gateway and by Cloudflare's codemode.
- **Inside the sandbox:**
  - every source is a global namespace object, with `ns.tool(args)` returning a Promise;
  - plus `search(query, limit?)`, `describe(path)` and `console.log/info/warn/error`, which are
    captured into `logs`.

### B5. Binary interface files

`<config>/binaries/<name>.json`, validated with zod:

```ts
export interface BinaryParam {
  type: "string" | "number" | "boolean" | "path" | "string[]";
  role?: "input" | "output" | "target"; // input/output for type "path"; target = host, URL or CIDR (scope gate)
  required?: boolean; // default false
  description?: string;
  enum?: string[];
}
export type ArgvPart =
  | string // literal
  | { param: string; flag?: string; spread?: boolean }; // flag is prepended; spread expands string[]
export interface BinaryCommand {
  description: string;
  sideEffects: boolean; // default true
  params: Record<string, BinaryParam>;
  argv: ArgvPart[];
}
export interface BinaryInterface {
  name: string;
  path: string;
  description: string;
  raw: boolean; // true → single command "run" taking { args: string[] }
  network: boolean; // default false
  timeoutMs: number; // default 120_000
  maxOutputChars: number; // default 12_000
  versionArgs?: string[]; // e.g. ["-version"]
  commands: Record<string, BinaryCommand>;
}
export interface ExecResult {
  exitCode: number | null;
  signal: string | null;
  stdout: string;
  stderr: string;
  truncated: boolean;
  timedOut: boolean;
  files: { path: string; change: "created" | "modified" }[]; // absolute, inside an allowed folder
}

// scope/engagements.ts: the user's format, unchanged
export interface Engagement {
  id: string;
  approved_by: string;
  purpose: string;
  created_at: string;
  expires_at: string;
  targets: string[]; // exact host, "*.suffix", IPv4 CIDR, or "*" only with unrestricted
  unrestricted?: boolean;
  allow: { targeted?: boolean; read?: boolean };
}
export type ScopeDecision =
  { allowed: true; engagement: string } | { allowed: false; reason: string };
export interface ScopeGate {
  check(call: { path: string; targets: string[]; network: boolean }, now?: Date): ScopeDecision; // also audits
}
```

A binary's command is called as a tool `<binary>.<command>` and returns `ExecResult`.

### B6. Engine

```ts
// engine.ts
export interface Engine {
  paths: OuiPaths;
  config: OuiConfig;
  registry: ToolRegistry;
  runs: RunStore;
  codemode: Codemode;
  scope: ScopeGate;
  problems: RegistryProblem[];
  setClientRoots(roots: string[]): void; // from the MCP client's roots; replaces the previous set
  roots(): string[]; // primary first (first client root, else workspace), then workspace, other client roots, config folders; deduplicated
  close(): Promise<void>;
}
export function createEngine(options: {
  paths: OuiPaths;
  openDb: (file: string) => SqlDatabase;
}): Promise<Engine>;
```

---

## Part C: Milestone 1 tasks

Run every command from the repo root with `OPENUI_TELEMETRY_DISABLED=1 DO_NOT_TRACK=1` set.
Engine tests: `pnpm --filter @oui/engine test`.

### Task 1: Package scaffold, paths and config

**Files:**

- Create:
  - `packages/oui-engine/{package.json,tsconfig.json,tsconfig.test.json,eslint.config.cjs}`;
  - `packages/oui-engine/src/{index.ts,name.ts}`;
  - `packages/oui-engine/src/config/{paths.ts,config.ts}`;
  - `planning/upstream-patches.md`.
- Modify: `pnpm-workspace.yaml` (add `- "apps/*"` under `packages:`).
- Test: `packages/oui-engine/src/config/__tests__/{paths,config}.test.ts`.

**Interfaces:**

- Consumes: nothing.
- Produces: B1, and `OUI_NAME = "oui"`.

- [ ] **Step 1: Write failing tests**
  - `resolvePaths uses XDG dirs on linux`: given `XDG_CONFIG_HOME=/x/c` and
    `XDG_DATA_HOME=/x/d`, expect `config === "/x/c/oui"`, `data === "/x/d/oui"` and
    `db === "/x/d/oui/oui.db"`.
  - `resolvePaths falls back to ~/.config and ~/.local/share`.
  - `resolvePaths uses Application Support on darwin`.
  - `workspace defaults to "<home>/OpenUI Workspace" and OUI_WORKSPACE overrides it`.
  - `loadConfig returns defaults when the file is missing`: expect
    `{ version: 1, folders: [], mcp: [], policy: {}, unsandboxed: [] }`.
  - `resolvePaths puts engagements in <config>/engagements and the audit log at <data>/scope-audit.jsonl`.
  - `saveConfig writes mode 0o600 and loadConfig round-trips`.
  - `loadConfig rejects version 2 with a message naming the file`.
- [ ] **Step 2: Run to confirm they fail.** `pnpm install && pnpm --filter @oui/engine test`.
      Expected: FAIL, with modules not found.
- [ ] **Step 3: Implement `resolvePaths`, `loadConfig` and `saveConfig` (B1).** `saveConfig`
      writes `config.json.tmp`, then `rename`s it over the target. Add dependencies: `zod` (catalog),
      `vitest ^4.1.12`, `typescript` (catalog).
- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: Write `planning/upstream-patches.md`.** It's a table with columns path, reason,
      commit. Add rows for the `pnpm-workspace.yaml` glob and for each file the security-fix commits
      changed (`git show --stat c168875^..5ce165c`).
- [ ] **Step 6: Commit.** `feat(oui-engine): scaffold package with paths and config`.

### Task 2: SQLite store and run log

**Files:**

- Create: `packages/oui-engine/src/store/{sql.ts,migrations.ts,runs.ts,ulid.ts}`.
- Test: `packages/oui-engine/src/store/__tests__/runs.test.ts`.

**Interfaces:**

- Consumes: nothing.
- Produces: B2.

- [ ] **Step 1: Write failing tests** (using `openNodeSqlite(":memory:")`):
  - `start returns a sortable id and list returns newest first`;
  - `addCall then get returns calls ordered by seq`, with `args` and `result` round-tripped as JSON;
  - `finish sets status, value, endedAt`;
  - `migrate is idempotent`: run it twice, no error, `schema_version` is 1.
- [ ] **Step 2: Run to confirm they fail.**
- [ ] **Step 3: Implement `openNodeSqlite`, `migrate` and `createRunStore`.**
  - Tables: `schema_version(version)`, `runs(id, started_at, ended_at, code, status, value_json,
error, diagnostics_json, logs_json)`, `run_calls(run_id, seq, path, args_json, result_json,
error, ms)`.
  - `ulid.ts` is a 26-character time-sortable id. No dependency needed.
- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(oui-engine): sqlite run log`.

### Task 3: Tool naming and registry

**Files:**

- Create: `packages/oui-engine/src/tools/{naming.ts,types.ts,registry.ts}`.
- Test: `packages/oui-engine/src/tools/__tests__/{naming,registry}.test.ts`.

**Interfaces:**

- Consumes: nothing.
- Produces: B3.

- [ ] **Step 1: Write failing tests:**
  - `sanitizeName follows Cloudflare's rules`:
    - `"list-pull.requests"` → `"list_pull_requests"`;
    - `"3d-render"` → `"_3d_render"`;
    - `"delete"` → `"delete_"`;
    - `"already_ok"` is unchanged.
  - `flatName("ffmpeg","convert") === "ffmpeg__convert"`.
  - `registry rejects two tools that collide after sanitizing`, with an error naming both original
    names.
  - `refresh records a throwing source as a problem and keeps the others`.
  - `call routes "src.tool" to the source with the original tool name`.
- [ ] **Step 2: Run to confirm they fail.**
- [ ] **Step 3: Implement.** Reserved words: the ECMAScript reserved words plus `arguments`,
      `eval`, `undefined`, `NaN`, `Infinity`. Non-identifier characters become `_`, and a leading digit
      gets a `_` prefix.
- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(oui-engine): tool registry with safe names`.

### Task 4: Type declarations from schemas

**Files:**

- Create: `packages/oui-engine/src/codemode/declarations.ts`.
- Test: `packages/oui-engine/src/codemode/__tests__/declarations.test.ts`.

**Interfaces:**

- Consumes: `ToolDescriptor` (Task 3).
- Produces:
  - `schemaToTs(schema: JsonSchema): string`;
  - `declarationFor(tool: ToolDescriptor): string`;
  - `declarationsFor(tools: ToolDescriptor[]): string`, which also declares the `search`,
    `describe` and `console` globals.

- [ ] **Step 1: Write failing tests:**
  - an object with required `a: string` and optional `b: number` → `{ a: string; b?: number }`;
  - `enum ["x","y"]` → `"x" | "y"`;
  - an array of strings → `string[]`;
  - `anyOf` → a union;
  - an unknown or `$ref` schema → `unknown`;
  - `declarationFor` →
    `declare namespace ffmpeg { /** Convert media. */ function convert(args: {...}): Promise<unknown>; }`
    when there's no output schema;
  - `descriptions are escaped so "*/" cannot end the comment`.
- [ ] **Step 2: Run to confirm they fail.**
- [ ] **Step 3: Implement a small in-house converter.**
  - _Decision:_ no `json-schema-to-typescript`. It pulls in prettier and does filesystem `$ref`
    resolution, which bloats the compiled binary.
  - Supported: `type` (including arrays of types), `properties`, `required`, `items`, `enum`,
    `const`, `anyOf`/`oneOf`, `additionalProperties`, `description` (as JSDoc). Everything else
    becomes `unknown`.
- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(oui-engine): typescript declarations for tools`.

### Task 5: Search and describe

**Files:**

- Create: `packages/oui-engine/src/codemode/search.ts`.
- Test: `packages/oui-engine/src/codemode/__tests__/search.test.ts`.

**Interfaces:**

- Consumes: `ToolDescriptor`, `declarationFor`.
- Produces: `createIndex(tools: ToolDescriptor[]): { search(query: string, limit?: number): SearchHit[] }`.

- [ ] **Step 1: Write failing tests:**
  - `"convert video"` ranks `ffmpeg.convert` (name and description match) above `jq.query`;
  - `limit` defaults to 10;
  - an empty query returns `[]`;
  - ties sort by `path`.
- [ ] **Step 2: Run to confirm they fail.**
- [ ] **Step 3: Implement.**
  - Tokens: lowercase, split on non-alphanumerics and `_`.
  - Score per query token: 3 for each name or source token match, 1 for each description token
    match.
  - Drop hits with a score of 0.
- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(oui-engine): tool search`.

### Task 6: Type-check and strip

**Files:**

- Create:
  - `packages/oui-engine/src/codemode/{typecheck.ts,strip.ts}`;
  - `packages/oui-engine/scripts/embed-ts-libs.ts`;
  - `packages/oui-engine/src/codemode/ts-libs.generated.ts` (generated, committed).
- Test: `packages/oui-engine/src/codemode/__tests__/typecheck.test.ts`.

**Interfaces:**

- Consumes: `declarationsFor` output (a string).
- Produces:
  - `createChecker(): { check(code: string, declarations: string): Diagnostic[] }`;
  - `stripTypes(code: string): string`.

- [ ] **Step 1: Write failing tests:**
  - `valid code returns []`: the code `async () => (await ffmpeg.convert({ input: "a.mp4", output: "a.gif" }))`
    against a declaration with `input: string; output: string`.
  - `wrong argument type is reported at the model's own line and column`: `input: 5` gives one
    diagnostic, `line === 1`, and a message containing `number`.
  - `a misspelled tool is reported`.
  - `non-function code is rejected`: `1 + 1` gives a diagnostic telling the model to write
    `async () => { … }`.
  - `stripTypes removes annotations and keeps behavior`.
  - `second check of similar code takes under 300 ms` (a soft budget; log a warning instead of
    failing on CI).
- [ ] **Step 2: Run to confirm they fail.**
- [ ] **Step 3: Implement.**
  - An in-memory `ts.CompilerHost`, `lib: ["es2022"]`, `strict: true`, `noEmit`. Reuse the
    `ts.Program` through `oldProgram` between checks.
  - Wrap the model code as `const __oui_run: () => Promise<unknown> = (\n<code>\n);`. Map lines
    back by subtracting 1.
  - `embed-ts-libs.ts` copies the `lib.es2022` reference closure from `typescript/lib` into
    `ts-libs.generated.ts` as a `Record<string,string>`, so the compiled binary needs no
    `node_modules`.
  - Add the script to `package.json` as `"embed:ts-libs"`.
  - `stripTypes` uses `ts.transpileModule` with target ES2022.
- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(oui-engine): type-check model code before running`.

### Task 7: QuickJS sandbox

**Files:**

- Create: `packages/oui-engine/src/codemode/{sandbox.ts,limits.ts}`.
- Test: `packages/oui-engine/src/codemode/__tests__/sandbox.test.ts`.

**Interfaces:**

- Consumes: `Limits`.
- Produces:
  - `runInSandbox(js: string, options: SandboxOptions): Promise<SandboxOutcome>`, where:
    - `SandboxOptions = Limits & { namespaces: Record<string, string[]>; callTool(path: string, args: unknown): Promise<unknown>; search(q: string, limit?: number): unknown; describe(p: string): unknown }`;
    - `SandboxOutcome = { status: "ok"; value: unknown; logs: string[] } | { status: "error" | "timeout" | "limit"; error: string; logs: string[] }`.

- [ ] **Step 1: Write failing tests:**
  - `returns the awaited value`: `async () => 41 + 1` → `{ status: "ok", value: 42 }`.
  - `tool calls reach the host with JSON args and resolve with JSON results`.
  - `no host globals`: `typeof require`, `typeof process`, `typeof fetch` and `typeof globalThis.Deno`
    are all `"undefined"`.
  - `console output is captured in order`.
  - `thrown errors become status "error" with the message`.
  - **Review Focus 3:**
    - `an infinite loop ends as "timeout" within timeoutMs + 1000`;
    - `a 300 MB allocation ends as "limit"`;
    - `a 1 MB return value is replaced by { truncated: true, preview } with preview.length === maxResultChars`.
  - `the 257th tool call fails the run with status "limit"`.
- [ ] **Step 2: Run to confirm they fail.**
- [ ] **Step 3: Implement with the asyncify single-file variant.**
  - `newQuickJSAsyncWASMModule` from `@jitl/quickjs-singlefile-mjs-release-asyncify`.
    _Decision:_ single-file, so the wasm is inlined for `bun build --compile`.
  - Set `runtime.setMemoryLimit(memoryBytes)`, and an interrupt handler based on a deadline.
  - Each namespace gets an object whose functions are `newAsyncifiedFunction`s that
    `JSON.stringify` across the boundary.
  - Dispose every handle.
- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(oui-engine): quickjs sandbox with limits`.

### Task 8: Scope gate (engagements)

**Files:**

- Create: `packages/oui-engine/src/scope/{engagements.ts,match.ts,gate.ts,targeted-defaults.ts}`.
- Test: `packages/oui-engine/src/scope/__tests__/{match,gate}.test.ts`.

**Interfaces:**

- Consumes: `OuiPaths.engagements`, `OuiPaths.scopeAudit`.
- Produces:
  - B5 `Engagement`, `ScopeDecision`, `ScopeGate`;
  - `createScopeGate(options: { dir: string; auditFile: string }): ScopeGate`;
  - `importEngagements(fromDir: string, toDir: string): Promise<{ imported: string[]; skipped: { file: string; reason: string }[] }>`;
  - `matchTarget(target: string, pattern: string): boolean`.

- [ ] **Step 1: Write failing tests:**
  - **`matchTarget`:**
    - an exact host matches only itself;
    - `"*.client-x.example"` matches `"a.client-x.example"` but not `"client-x.example.evil"`;
    - `"10.20.0.0/16"` matches `"10.20.3.4"` and `"http://10.20.3.4:8080/x"`;
    - a URL's host is extracted before matching.
  - **Unrestricted:** `"*" matches only when the engagement has unrestricted true`.
  - **Gate decisions:**
    - `no engagements → a call with targets is denied, reason "no engagement covers <target>"`;
    - `allow.targeted false → denied even if the target matches`;
    - `expires_at in the past → ignored (deny)`;
    - `a malformed file → ignored, and the others still load`;
    - `network true with no targets needs allow.read`;
    - `network false with no targets is allowed without an engagement`;
    - `every decision appends one JSON line {ts, path, targets, allowed, engagement|reason} to the
audit file`.
  - **Import:** `importEngagements copies valid files, skips malformed ones with reasons, and never
copies the audit log`.
- [ ] **Step 2: Run to confirm they fail.**
- [ ] **Step 3: Implement.**
  - Engagement files are re-read when the directory's mtime changes, so new engagements apply
    without a restart.
  - Copy the user's `TARGETED` table from `codemode/scope.mjs` into `targeted-defaults.ts` as
    data. Its `NETWORK_BINARIES` set becomes `network: true` on matching binary interfaces during
    `importBinbridge`, so add that one-line rule to Task 11's import.
- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(oui-engine): fail-closed scope gate with engagements`.

### Task 9: Binary interfaces and argv

**Files:**

- Create: `packages/oui-engine/src/binaries/{interface.ts,argv.ts,workspace.ts}`.
- Test: `packages/oui-engine/src/binaries/__tests__/{interface,argv,workspace}.test.ts`.

**Interfaces:**

- Consumes: B5 types.
- Produces:
  - `BinaryInterfaceSchema` (zod);
  - `loadInterfaces(dir: string): Promise<{ interfaces: BinaryInterface[]; problems: RegistryProblem[] }>`;
  - `buildArgv(command: BinaryCommand, args: Record<string, unknown>, roots: string[]): { argv: string[]; targets: string[] }`;
  - `resolveInRoots(p: string, roots: string[]): string`;
  - `class PathNotAllowedError extends Error`;
  - `commandInputSchema(command: BinaryCommand): JsonSchema`;
  - `looksLikeTarget(arg: string): boolean`.

- [ ] **Step 1: Write failing tests:**
  - `a raw interface exposes one "run" command taking args: string[]`.
  - `buildArgv maps literals, flags and spreads in order`: for `["-y","-i",{param:"input"},{param:"output"}]`
    → `argv` is `["-y","-i","<ws>/a.mp4","<ws>/a.gif"]`.
  - `role "target" params are returned in targets`.
  - `raw args that parse as URL, host, IPv4 or CIDR are returned in targets when the interface has
network true`.
  - `a missing required param throws naming it`.
  - `an enum violation throws`.
  - **Review Focus 2:**
    - `"../x"` throws `PathNotAllowedError`;
    - `"/etc/passwd"` throws;
    - `a symlink inside the workspace to a directory outside throws`;
    - `a not-yet-existing output path inside the workspace is allowed`;
    - `names with spaces and unicode inside the workspace are allowed`.
  - `a path in a second root (a project folder) is allowed`.
  - `raw args that look like paths (contain "/" or start with ".") are checked; other args pass
untouched`.
  - `an invalid interface file is reported as a problem with its file name, the others load`.
- [ ] **Step 2: Run to confirm they fail.**
- [ ] **Step 3: Implement.** `resolveInRoots`:
  1. Resolve relative paths against `roots[0]`.
  2. `realpath` the longest existing prefix.
  3. Re-append the rest.
  4. Require the result to equal some root's realpath, or start with it plus a path separator.
- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(oui-engine): typed binary interfaces and safe argv`.

### Task 10: Sandboxed binary runner

**Files:**

- Create: `packages/oui-engine/src/binaries/{sandbox.ts,exec.ts,source.ts}`.
- Test: `packages/oui-engine/src/binaries/__tests__/{exec,source}.test.ts` (the bwrap cases use
  `describe.skipIf(!hasBwrap)`).

**Interfaces:**

- Consumes:
  - `BinaryInterface`, `buildArgv`, `resolveInRoots` (Task 9);
  - `ScopeGate` (Task 8);
  - `ToolSource` (Task 3);
  - `commandInputSchema` (Task 9).
- Produces:
  - `detectSandbox(): Promise<"bwrap" | "sandbox-exec" | "none">`;
  - `bwrapArgs(options: { file: string; argv: string[]; cwd: string; roots: string[]; network: boolean; readOnly?: string[] }): string[]`;
  - `execBinary(spec: { file: string; args: string[]; cwd: string; roots: string[]; timeoutMs: number; maxOutputChars: number; signal: AbortSignal }): Promise<ExecResult>`;
  - `createBinarySources(interfaces: BinaryInterface[], options: { sandbox: "bwrap" | "sandbox-exec" | "none"; unsandboxed: Set<string>; scope: ScopeGate }): ToolSource[]`.
    Roots come from each call's `CallContext.roots`. The scope check runs before spawning, using
    `buildArgv`'s `targets`.

- [ ] **Step 1: Write failing tests:**
  - **`bwrapArgs` builds this exact list:**
    - `--ro-bind` for `/usr`, `/bin`, `/lib`, `/lib64`, `/etc` (where they exist) and the binary's
      directory;
    - `--tmpfs /tmp`, `--tmpfs $HOME`;
    - `--bind <root> <root>` for each root, then `--chdir <cwd>`;
    - `--unshare-all`, plus `--share-net` only when `network` is true;
    - `--die-with-parent`, `--new-session`;
    - `--`, the file, then argv.
  - **bwrap behaviour:**
    - `inside bwrap, ~/.ssh is not visible`;
    - `writing outside the workspace fails`;
    - `with network false, /sys/class/net lists only lo`.
  - **`execBinary`:**
    - `stdin is /dev/null`: `cat` returns immediately with empty output.
  - **Review Focus 1:**
    - `yes is capped at maxOutputChars with truncated true`;
    - `sleep 10 with timeoutMs 200 returns timedOut true and kills the process group`: no
      leftover `sleep` process.
  - **Folder changes:** `files lists files in the roots created or modified by the run`.
  - **Scope gate:** `a binary call whose targets the scope gate denies never spawns`. Use a
    `ScopeGate` stub and a spawn spy.
  - **Sandbox refusal:**
    - `with sandbox "none" a binary not in unsandboxed is refused with a message telling the user how to allow it`;
    - `with sandbox "none" a binary in unsandboxed runs`.
  - **The tool source:** `the source lists one tool per command with readOnly = !sideEffects and the
command's input schema`.
- [ ] **Step 2: Run to confirm they fail.**
- [ ] **Step 3: Implement.**
  - **Spawning:** `node:child_process.spawn` with `detached: true` (its own process group),
    `stdio: ["ignore","pipe","pipe"]`, and `shell: false`. On timeout or abort, kill with
    `process.kill(-pid, "SIGKILL")`.
  - **Folder changes:** compare a snapshot of `mtimeMs` and size in `cwd` before and after the run,
    capped at 10_000 entries. Only `cwd` is snapshotted, not every root.
- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(oui-engine): bwrap-sandboxed binary runner`.

### Task 11: Import the user's binbridge list

**Files:**

- Create: `packages/oui-engine/src/binaries/import.ts`.
- Test: `packages/oui-engine/src/binaries/__tests__/import.test.ts`.

**Interfaces:**

- Consumes: `BinaryInterface`.
- Produces:
  - `importBinbridge(json: unknown): { interfaces: BinaryInterface[]; skipped: { name: string; reason: string }[] }`;
  - `writeInterfaces(dir: string, interfaces: BinaryInterface[], options: { overwrite: boolean }): Promise<string[]>`.

- [ ] **Step 1: Write failing tests:**
  - `{ binaries: [{ name: "jq", path: "/usr/bin/jq", description: "JSON query" }] }` → one raw
    interface, network false, timeout 120_000, output cap 12_000.
  - **Review Focus 5:**
    - `an entry without path is skipped with reason "missing path"`;
    - `a path that does not exist is skipped with reason "not found: <path>"`;
    - `a duplicate name is skipped`.
  - `existing interface files are not overwritten unless overwrite is true`.
  - `binaries named in NETWORK_BINARIES (nmap, nuclei, ffuf, gobuster, sqlmap, nikto, whatweb, gh,
yt-dlp) import with network true`, so the scope gate checks their targets.
- [ ] **Step 2: Run to confirm they fail.**
- [ ] **Step 3: Implement.** Sanitise `name` with `sanitizeName`. Export `NETWORK_BINARIES` from
      `src/scope/targeted-defaults.ts` (Task 8).
- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(oui-engine): import binbridge binaries`.

### Task 12: MCP host and upstreams import

**Files:**

- Create: `packages/oui-engine/src/mcp/{host.ts,import.ts,catalog.ts}`.
- Test: `packages/oui-engine/src/mcp/__tests__/{host,import}.test.ts`. They use a fixture stdio
  server, `src/mcp/__tests__/fixtures/echo-server.mjs`, built on `McpServer` from the SDK, with
  tools `echo` (read-only annotation) and `crash` (exits the process).

**Interfaces:**

- Consumes:
  - `McpSourceConfig` (B1), `ToolSource`;
  - `bwrapArgs` (Task 10), `sanitizeName`;
  - `ScopeGate`, `TARGETED_DEFAULTS` (Task 8).
- Produces:
  - `createMcpSource(config: McpSourceConfig, options: { sandbox: "bwrap" | "sandbox-exec" | "none"; catalogFile: string; scope: ScopeGate; roots: () => string[] }): ToolSource`;
  - `importUpstreams(json: unknown, options: { file: string; platform: NodeJS.Platform; vars: Record<string, string> }): { sources: McpSourceConfig[]; skipped: { name: string; reason: string }[] }`.

- [ ] **Step 1: Write failing tests:**
  - **Listing tools:** `list returns echo with readOnly true from annotations.readOnlyHint, and
crash with sideEffects true`.
  - **Calls:** `call echo returns the text content`.
  - **Review Focus 4:**
    - `after crash, the next call restarts the server once and succeeds`;
    - `a server whose command does not exist becomes a registry problem, other sources still list`.
  - **On-demand loading:**
    - `on-demand sources list from the catalog file without starting`;
    - `a missing catalog starts the source once and writes it`.
  - **Import:**
    - it expands `${CODEMODE_ROOT}` to the file's folder, `${NODE_BIN}` from `vars`, and
      `${PYTHON_BIN:-python3}` to `python3` when unset;
    - `transport "streamable-http" keeps url and headers`.
  - **Import, Review Focus 5:**
    - `an unknown ${VAR} skips the entry with reason "unknown variable VAR"`;
    - `platforms not including the current one skips`;
    - `enabled false imports as disabled`.
  - **Import, behaviour kept from today:** `imported stdio sources get network true, readWrite
[cwd], sandbox true, and the summary lists them as "network on, review"`.
  - **Import, replaced servers:** `sources named binbridge or binary-anything import with enabled
false and the reason "replaced by the binary layer"`.
  - **Import, never unsandboxes:** `import never sets sandbox false`.
  - **Scope targets:** `the import seeds targets for cli-bridge, webcrawl and api-anything from
TARGETED_DEFAULTS`. That's a data copy of the `TARGETED` table in the user's
    `codemode/scope.mjs`, kept in `src/scope/targeted-defaults.ts`.
- [ ] **Step 2: Run to confirm they fail.**
- [ ] **Step 3: Implement.**
  - **Clients:** `Client` from the SDK, with `StdioClientTransport` or
    `StreamableHTTPClientTransport`.
  - **Under bwrap**, stdio servers are spawned as `bwrap <args> -- <command> <args>`. The bwrap
    arguments add:
    - `--ro-bind $HOME $HOME`, with `--tmpfs` over `~/.ssh`, `~/.gnupg`, `~/.aws`,
      `~/.config/gh` and `~/.netrc` where present;
    - `--bind` for `cwd`, each `readWrite` path, and each allowed root.
  - **Unsandboxed sources** (`sandbox: false`, set only by `oui mcp-host unsandbox`) spawn the
    command directly. Their descriptors carry `sideEffects: true` unless the tool is annotated
    read-only.
  - **Scope gate for MCP tools:** when `targets[tool]` names parameters, their values go through
    `scope.check` before the call. A denied call never reaches the server.
  - **The catalog file** is `<data>/catalog.json`, keyed by source name plus a SHA-256 of its
    config.
  - **Start-up timeout:** `startupTimeoutMs` (default 30_000).
- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(oui-engine): mcp host with upstreams import`.

### Task 13: Codemode `execute` and the engine

**Files:**

- Create: `packages/oui-engine/src/codemode/codemode.ts`, `packages/oui-engine/src/engine.ts`.
- Test: `packages/oui-engine/src/__tests__/engine.test.ts`. It uses a temporary home with one
  binary interface for `/bin/echo` and the fixture MCP server from Task 12.

**Interfaces:**

- Consumes: Tasks 1 to 12.
- Produces: B4 `Codemode`, B6 `createEngine`.

- [ ] **Step 1: Write failing tests:**
  - **The end-to-end case:**
    - `execute runs typed code that calls echo.run and the MCP echo tool, and returns both results`;
    - the run log has 2 calls, with `seq` values 0 and 1.
  - `a type error returns status "type_error" with diagnostics, and no tool was called` (the
    source's call spy has 0 calls).
  - `policy "deny" on "echo.*" fails the call with "denied by policy"`.
  - `policy "allow" does not override a scope-gate denial`: an interface with a `role: "target"`
    param, no engagements, so the call fails with `"no engagement covers"` and one audit line is
    written.
  - `setClientRoots adds a project folder; a binary call on a file there succeeds, and after
setClientRoots([]) the same call fails with PathNotAllowedError`.
  - `search finds "echo" tools from both sources; describe returns the declaration`.
  - `createEngine reports problems from a broken source but still starts`.
- [ ] **Step 2: Run to confirm they fail.**
- [ ] **Step 3: Implement `createCodemode` and `createEngine`.**
  - **`execute` pipeline:**
    1. `runs.start`;
    2. `check`;
    3. on diagnostics, finish as `type_error`;
    4. `stripTypes`;
    5. `runInSandbox` with `callTool` doing the policy check, `registry.call` (with
       `ctx.roots = engine.roots()`; the scope check happens inside the binary and MCP sources) and
       `runs.addCall`;
    6. `runs.finish`.
  - **Rebuilding:** declarations and the search index are rebuilt after every `registry.refresh()`.
- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(oui-engine): codemode execute and engine assembly`.

### Task 14: `oui mcp`, the CLI, and the binary

**Files:**

- Create:
  - `apps/oui/{package.json,tsconfig.json,eslint.config.cjs}`;
  - `apps/oui/src/{main.ts,bun-sqlite.ts,commands/*.ts}`;
  - `packages/oui-engine/src/faces/mcp-server.ts`.
- Test:
  - `packages/oui-engine/src/faces/__tests__/mcp-server.test.ts` (SDK `InMemoryTransport`);
  - `apps/oui/src/__tests__/cli.test.ts`.

**Interfaces:**

- Consumes: `Engine`.
- Produces:
  - `createOuiMcpServer(engine: Engine): McpServer`, with these tools:
    - `search {query: string, limit?: number}`;
    - `describe {path: string}`;
    - `execute {code: string, timeout_ms?: number}`;
    - `list_runs {limit?: number}`.
  - `oui mcp`;
  - `oui run <file|->`;
  - `oui bin import <file>`, `oui bin list`, `oui bin test <name>` (runs `versionArgs`);
  - `oui mcp-host import <file>`, `oui mcp-host check`, `oui mcp-host unsandbox <name>`;
  - `oui scope import <dir>`, `oui scope list`;
  - `oui runs [--limit n]`.

- [ ] **Step 1: Write failing tests:**
  - **MCP server:**
    - `the server lists exactly search, describe, execute, list_runs`;
    - `execute's description names every namespace, but no schemas`;
    - `execute returns ExecuteResult as JSON text; type errors set isError false and include
diagnostics`, so the model can fix them.
    - `after initialize, a client that declares roots has its file:// roots passed to
engine.setClientRoots`, and `a roots/list_changed notification refreshes them`.
  - **CLI:**
    - `oui run reads code from a file and prints the result JSON; exit code 0 on ok, 1 otherwise`;
    - `oui run adds the current directory as a root`, so it works in a repo the way `oui mcp` does
      under Claude Code;
    - `oui bin import prints imported and skipped counts`;
    - `oui mcp-host check prints one line per source: ok with tool count, or the start-up error and
the hint "if this server needs host access: oui mcp-host unsandbox <name>"`;
    - `oui mcp-host unsandbox sets sandbox false and prints a warning`;
    - `oui scope import copies engagements and prints imported and skipped`.
- [ ] **Step 2: Run to confirm they fail.**
- [ ] **Step 3: Implement.**
  - **The CLI** uses `node:util.parseArgs`. `main.ts` picks `openBunSqlite` when
    `typeof Bun !== "undefined"`, and `openNodeSqlite` otherwise.
  - **`oui mcp`** uses `StdioServerTransport`, and logs go to stderr only.
  - **`apps/oui/package.json` scripts:**
    - `"build": "bun build src/main.ts --compile --outfile dist/oui"`;
    - `"test": "vitest run"`.
- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: Build the binary.**
  - Ask the user to install Bun if `bun --version` fails. Don't run a remote install script
    without their OK.
  - Then run `pnpm --filter @oui/cli build`.
  - Expected: `apps/oui/dist/oui` exists, and
    `echo 'async () => 1 + 1' | apps/oui/dist/oui run -` prints `"value": 2`.
- [ ] **Step 6: Exit check with the user's own setup** (the user's machine, with their OK):
  1. `apps/oui/dist/oui bin import ~/super-anything/.mcp-cli-bridge/codemode/binaries.json`;
  2. `apps/oui/dist/oui mcp-host import ~/super-anything/.mcp-cli-bridge/codemode/upstreams.json`;
  3. `apps/oui/dist/oui scope import ~/super-anything/.mcp-cli-bridge/codemode/engagements`;
  4. `apps/oui/dist/oui mcp-host check`;
  5. `apps/oui/dist/oui run` on a script that calls `jq.run` and one MCP tool, then on one that
     calls a scanner on an un-engaged target. Expected: denied, and audited.

  Show the user the import and check summaries. They decide:
  - which servers to unsandbox;
  - whether to run `claude mcp add oui -- <abs path>/apps/oui/dist/oui mcp`, which changes their
    Claude Code config.

- [ ] **Step 7: Commit.** `feat(oui): mcp server, cli and compiled binary`.

### Task 15: Upstream sync script

**Files:**

- Create:
  - `apps/oui/scripts/sync-upstream.mjs`;
  - `planning/upstream-sync.json` (`{ "upstream": "https://github.com/thesysdev/openui.git", "lastSynced": "54e8cac" }`, with the full SHA).
- Test: `apps/oui/scripts/__tests__/sync-upstream.test.mjs`. It builds throwaway git repos in a temp
  folder: a fake upstream with commits A and B, and a "standalone" repo re-rooted on A's tree with
  a local edit.

**Interfaces:**

- Consumes: nothing.
- Produces: `node apps/oui/scripts/sync-upstream.mjs [--dry-run]`, which exits 0 when the sync is
  applied or already up to date, and 2 on conflicts.

- [ ] **Step 1: Write failing tests:**
  - `dry-run prints the commit range and changed file count, and changes nothing`.
  - `a clean sync applies A..B, commits "sync(upstream): thesysdev/openui <A7>..<B7>", and updates
lastSynced to B`.
  - `already up to date exits 0 with no commit`.
  - `a conflicting local edit leaves conflict markers via --3way, exits 2, does not commit, and
does not update lastSynced`.
  - `it refuses to run with a dirty working tree`.
- [ ] **Step 2: Run to confirm they fail.** `node --test apps/oui/scripts/__tests__/`.
- [ ] **Step 3: Implement.**
  1. `git fetch upstream`.
  2. `git diff --binary <lastSynced> upstream/main > tmp.patch`.
  3. `git apply --3way --index tmp.patch`.
  4. On success, `git commit`, then write and stage `planning/upstream-sync.json` in the same
     commit.

  Use `execFileSync`, never a shell.

- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: First real sync, with the user's OK.**
  1. Run `--dry-run`. It shows `54e8cac..0532274` (5 commits).
  2. Run it for real and resolve any conflicts against `planning/upstream-patches.md`.
  3. Run `pnpm install && pnpm -r run test`.
- [ ] **Step 6: Commit.** `feat(oui): upstream sync script`. The sync itself is its own commit,
      from step 5.

---

## Self-review notes

- **Spec coverage:**
  - Every section of the design is mapped to a milestone in Part A.
  - Milestone 1 covers these spec sections: codemode layer (typed API, discovery, type-check,
    sandbox, run log), binary layer (interfaces, raw import, allowed folders, running, Linux
    sandbox), scope gate, MCP servers (import, check, unsandbox opt-in), `oui mcp` with client
    roots, the CLI basics, store, folders, and the upstream sync.
  - These are deliberately later:
    - durable replay, undo and approvals: Milestone 2;
    - `oui bin add` (needs models): Milestone 3;
    - macOS sandbox: Milestone 6;
    - traces: Milestone 3.
- **Type consistency:** names are checked across Parts B and C. The following are used identically
  everywhere: `ToolSource.call(tool, …)`, `ToolRegistry.call(path, …)`, `CallContext.roots`,
  `ScopeGate.check`, `PathNotAllowedError`, `ExecuteResult.status`, and `RunStatus`.
- **Review Focus:** each of the five items has its test in its owning task (Tasks 7, 9, 10, 11 and
  12).
