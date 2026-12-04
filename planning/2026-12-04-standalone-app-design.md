# OpenUI Standalone: design

Date: 2026-12-04
Status: approved 2026-12-04 for the Milestone 1 build (subagent-driven). This engine-first design
replaces the earlier app-first version, whose decisions carry over except where noted.

## Intent

`~/openui-standalone` becomes a complete standalone system. In the user's words:

- **Standalone:** "it does not need another server running; it has everything natively, using
  binaries and codemode."
- **Keep Thesys:** "if we can keep the [Thesys code] and upgrade with it, keep it."
- **Today's best practice:** "I want to use today's best methods and practices … incorporate
  codemode and binary layers … something that will change the way we code."
- **The how is the builder's:** the user handed the setup to us ("the best way").

**The core idea.** Everything is code the model writes:

- the logic is codemode JavaScript or TypeScript;
- the tools are a typed layer over native binaries and MCP servers;
- the interface is OpenUI Lang.

Code that works isn't thrown away. It's kept as a typed, tested **skill** that shows up next to the
tools, so the system builds up a library of verified abilities as it's used, instead of the user
writing glue code. That's what "change the way we code" means here.

**Prior art the user already runs.** The user's `~/super-anything/.mcp-cli-bridge` setup has:

- a codemode gateway: `search` / `describe` / `execute`, with model code run in `node:vm`;
- `binbridge`, a list / help / run bridge over a `binaries.json` whitelist, passing plain argv
  arrays with no types;
- a dozen stdio MCP servers, among them `cli-bridge-rs`, `rust-anything` and `craft-anything`.

This design is that idea done properly: typed, sandboxed, durable, able to learn, and with OpenUI
on top.

**Who it's for.** The user hasn't said who else will run it. Design for **one person on their own
machine**: no accounts, no sharing between people, no hosting. It is the user's own project, not a
fork or a branch.

## Goals

1. **One engine, three ways in.** A single native binary, `oui` (placeholder name), runs:
   - the **desktop app**;
   - a **CLI**;
   - an **MCP server** that Claude Code and other agents can use in place of the user's current
     gateway.
2. **Codemode layer.** The model writes code against typed APIs and finds tools through `search` /
   `describe`. Code is type-checked before it runs, then runs in a real sandbox. Runs are durable:
   logged, pausable for approval, and replayable.
3. **Binary layer.** Any program on the machine becomes a typed tool:
   - it has a reviewed interface;
   - it runs in an OS sandbox;
   - it can only use the workspace folder;
   - it has no network unless its interface says so.
4. **Skills.** A run that worked can be saved as a named, typed function, with its recorded calls as
   its test. Skills are plain files in git, and search finds them next to tools.
5. **The OpenUI UI.** Chat with generated UI, dashboards with live data from tools and skills,
   Autofix, and saved artifacts and conversations, all local.
6. **Models are switchable:** hosted (any OpenAI-compatible API, with the user's own key) or local
   (a bundled llama.cpp), and mixable per task.
7. **Thesys's code is kept and keeps updating.** Its packages stay unedited, and their updates are
   pulled in.
8. **No calls to Thesys and no telemetry**, at run time or install time. Nothing leaves the machine
   except requests to the model endpoints the user has set up.

## Non-goals

- **Hosted-only Thesys features with no client code to port:** generated reports and slides, and
  web or image search. Not in v1 (_my call_).
- **Multi-user features:** hosting, sign-in, sharing between people, quotas, billing.
- **Importing data from OpenUI Cloud.** The user's data is local (_my call_).
- **Renaming the `@openuidev/*` packages**, which would break taking Thesys's updates.
- **Mobile, Vue, Svelte, Angular.** The app uses the React packages. _Open question:_ the user
  built a large Svelte app in `examples/app-frameworks/svelte` on 2026-12-04 (`8f67e2b`). If that's
  the UI they want, the desktop app is built around it instead. See the blueprint's open
  questions.
- **Rewriting Thesys's UI packages.**
- **WebAssembly components as a binary format.** They're portable and sandboxed by design, but
  native binaries come first. Revisit after v1.

## Anti-goals (failure even if it "works")

- **A hidden network dependency:** Thesys, PostHog, a CDN, or a server the user has to start.
- **Model code that reaches the host** other than through:
  - tools the user has turned on;
  - the allowed folders;
  - MCP servers the user has explicitly unsandboxed.
- **Weakening the user's scope gate.** The user's gateway refuses network-targeting tools unless an
  engagement covers the target. `oui` must never be looser.
- **An open port.** The only exception is llama.cpp in local mode, bound to `127.0.0.1` on a random
  port with a per-launch key.
- **A binary run through a shell**, or a binary run outside the OS sandbox without the user
  explicitly saying so.
- **Untyped glue.** If the model has to guess a tool's arguments, the binary layer has failed its
  job.

## Constraints

- **Shared checkout, no branches.** Work happens in `/home/celos/openui-standalone` on `main`. The
  user does not want branches or worktrees.
- **`main` has its own history.**
  - On 2026-12-04 it was re-rooted onto `bfa9479` "Import OpenUI from thesysdev/openui". That
    commit's tree is identical to Thesys's `54e8cac`.
  - Five commits follow it: the user's Svelte work (`8f67e2b`) and the security fixes
    (`e92a7d7`, `f962ae9`, `6419764`, `643cd7f`).
  - The remotes are `origin` (the user's `github.com/cc4480/openui-standalone`) and `upstream`
    (`github.com/thesysdev/openui`).
  - There's no shared history with `upstream`, so updates come in by the sync script (see _Keep
    Thesys's code and its updates_), not `git pull`.
- **Keep Thesys's code unedited.** See _Keep Thesys's code and its updates_.
- **Keep `docs/` out of it.** `docs/` is Thesys's docs site, which runs `prettier --check`.
  Planning docs live in `planning/`.
- **No server source.** Thesys's server code isn't in the repo. Where its behavior matters, the
  clients in `packages/server/src` and `packages/react-headless/src/cloud`, and their vitest tests,
  are the contract.
- **Use react-ui only.** `react-components` duplicates `react-ui` (375 of 501 file paths are
  shared).
- **Cloudflare's runtime isn't an option.** Its codemode package needs the Workers runtime, so the
  design borrows Cloudflare's ideas (search/describe, durable replay, secrets kept outside the
  sandbox) and runs them locally.
- **This machine has** `bwrap` and `cargo`, but not Bun yet.

## Approaches considered

**Shape.**

1. **Engine first. Chosen.** The two layers, skills, models and storage live in one engine binary.
   The desktop app, CLI and MCP server are thin ways into it.
   - It's usable in Claude Code from the first milestone.
   - Every way in gets the same tools and skills.
2. **App first (the earlier approved version).** The engine lives inside the desktop app's main
   process.
   - It's simpler at the start.
   - But the layers only exist inside the app, which works against "change the way we code".
3. **Engine in Rust.** It would be smaller and faster.
   - But Thesys's TypeScript (dashboards, Autofix, the OpenUI Lang parser) would need an embedded
     JavaScript engine anyway.
   - It doubles the languages, and it would slow everything down for little gain at this stage.

**Relationship to Thesys's code** (decided earlier and kept): a local stand-in answers the requests
Thesys's packages make to OpenUI Cloud, so their dashboard, artifact and Autofix code runs unchanged
and keeps taking updates. The other options were dropped:

- a new app on the front-end packages only would lose that code and its updates;
- building on the user's gateway would tie the system to one machine's setup.

## Design

### Layers

```
Ways in   desktop app (Tauri)  │  CLI: oui run / bin / skills / eval  │  MCP: oui mcp
───────────────────────────────┴──────────────────────────────────────┴──────────────
UI        OpenUI Lang: Thesys's lang-core, react-lang, react-ui, react-headless (unedited)
Engine    `oui`, one native binary (TypeScript, compiled with Bun)
  http        a Web-standard fetch handler: chat, Thesys stand-in routes, settings, approvals
  adapter     the Thesys stand-in: /v1 routes that Thesys's packages call
  codemode    typed API · search/describe · type-check → QuickJS sandbox · durable run log
  skills      saved runs as typed functions with tests (SKILL.md folders)
  binaries    typed interfaces · OS sandbox · workspace · approvals
  mcp-host    stdio MCP clients for existing servers (imports the user's upstreams.json)
  models      named OpenAI-compatible endpoints, plus a bundled llama.cpp
  store       SQLite (bun:sqlite) + plain files (XDG folders)
  traces      OpenTelemetry GenAI spans, kept locally
```

### Code layout

Everything new goes in new folders:

- `packages/oui-engine`: the engine library.
  - Plain TypeScript on Web-standard APIs.
  - Bun-specific parts (SQLite, spawning processes) sit behind small interfaces, so its tests run
    under vitest on Node like the rest of the repo.
- `apps/oui`: the `oui` command, compiled to one binary with `bun build --compile`.
- `apps/oui-desktop`: the Tauri shell and the React renderer.
- `planning/`: design docs and `upstream-patches.md`.
- Adding `apps/*` to `pnpm-workspace.yaml` is the one edit to a Thesys file. List it in
  `upstream-patches.md`.

### Codemode layer

- **Typed API.**
  - Every tool source gets generated TypeScript declarations:
    - MCP tools, from their JSON Schemas;
    - binaries, from their interface files (see _Binary layer_);
    - skills, from their own signatures.
  - Inside the sandbox, each source is a namespace (`ffmpeg.convert({...})`,
    `github.list_pull_requests({...})`). Outside it, the flat name is `source__tool`.
  - Names are made into valid JavaScript identifiers by Cloudflare's rules. Names that clash are an
    error.
- **Discovery.**
  - `search(query)` ranks tools and skills by name and description.
  - `describe(path)` returns one declaration with its docs.
  - The model never gets the whole catalog. The user's current catalog is over 1 MB.
- **Type-check, then run.**
  1. The model's code is checked with the TypeScript compiler against the generated declarations.
  2. Type errors go back to the model with nothing executed.
  3. Code that passes has its types stripped and runs.
- **Sandbox: QuickJS compiled to WebAssembly** (for example `quickjs-emscripten`).
  - No file, network or process access.
  - The only globals are the tool namespaces, `search` / `describe`, and `console`, which is
    captured.
  - Limits match Thesys's `execute.ts`: 60 s, 256 tool calls, 8 rounds, plus a memory cap.
  - Secrets never enter the sandbox. Tool calls cross to the engine and run there.
- **Durable runs.**
  - Every run is logged: code, each tool call with its arguments and result, timing, final value.
  - **When a call needs approval:** the run stops, the engine asks, then replays the code with the
    earlier results (Cloudflare's abort-and-replay).
  - **Matching on replay:** recorded calls match by tool, argument hash and occurrence. That makes
    concurrent calls such as `Promise.all` safe to replay.
  - **Undo:** a tool can declare an undo step in its interface. _Roll back run_ undoes the run's
    side effects in reverse order where every one of them has an undo step.
- **One surface everywhere.**
  - Chat's `codemode_execute`, the `oui mcp` tool `execute`, `oui run` and dashboard scripts all
    use this same runner.
  - Dashboard scripts reach it through the stand-in's `/v1/app/execute`.

### Binary layer

- **Interface files.** One JSON file per binary, in the config folder's `binaries/`. It has:
  - **path and version check**, for example `ffmpeg -version`;
  - **commands**, each with typed parameters and how they map to argv;
  - **which parameters are input and output paths**, so they can be checked against the workspace;
  - whether the command **has side effects** or **needs network**, an optional **undo**, and
    timeout and output caps.
- **Adding a binary.** `oui bin add <path>`:
  1. runs `--help` and reads `man` where it exists;
  2. has the model draft the interface;
  3. shows it to the user for review before saving.

  `oui bin import binaries.json` brings in the user's current list as _raw_ entries: one `run`
  command taking an argv array. Each one can be typed later.

- **Allowed folders** (_my call_; the user's tools such as jadx, ffmpeg, rea and
  `understand-anything` work on files wherever they are). A path is allowed if it's inside any of:
  - the workspace, by default `~/OpenUI Workspace`;
  - the **roots** the MCP client sends. Claude Code sends the project folder, so `oui mcp` works
    on the current repo;
  - the folders listed in config `folders`;
  - in the desktop app, folders the user adds to a chat.
- **Running.**
  - Always argv, never a shell. stdin is `/dev/null`.
  - The working directory is the first allowed folder that holds the inputs, otherwise the
    workspace.
  - Path parameters are resolved, including symlinks, and refused if they point outside every
    allowed folder.
  - Output is capped.
  - Files created or changed in allowed folders are reported back.
- **OS sandbox.**
  - **Linux:** every run goes through `bwrap`.
    - The system is mounted read-only.
    - The home folder is hidden.
    - The allowed folders are read-write.
    - It gets a private `/tmp`, and no network unless the interface says `network: true`.
    - It's killed with its parent.
  - **macOS:** a `sandbox-exec` profile with the same rules.
  - **No sandbox available:** binary runs are refused until the user turns on _run unsandboxed_ for
    that binary.
- **Scope gate (engagements).** This ports the user's gateway gate, `codemode/scope.mjs`, which is
  fail-closed. _My call: dropping it would weaken a safety control the user built on purpose._
  - **Marking what a tool targets:**
    - Interface parameters can have `role: "target"` (host, URL or CIDR).
    - MCP sources can list their target parameters per tool (`targets: { scan_ports: ["target"] }`).
      The user's existing table is ported as data.
    - A raw binary with `network: true` treats any argument that parses as a URL, host, IP or CIDR
      as a target.
  - **When a call is allowed:**
    - A call with a target runs only if an active engagement covers it with `allow.targeted`.
    - A network-reaching call without a target, such as search or fetch, needs `allow.read`.
  - **Engagement files** use the user's existing format: one JSON file each, with `id`,
    `approved_by`, `purpose`, `created_at`, `expires_at`, `targets` (exact host, `*.suffix`, IPv4
    CIDR, or `*` only with `unrestricted: true`) and `allow`.
    - They live in the config folder's `engagements/`.
    - `oui scope import <dir>` copies the user's existing ones.
    - Expired or malformed files are ignored, which means deny.
  - **Nothing overrides a denial.** _Always allow_ and policy `allow` never override the gate.
  - **Audit:** every decision is appended to `<data>/scope-audit.jsonl`.
  - **Limit:** bwrap can only switch networking fully on or off, so targets are enforced by
    checking arguments, as the gateway does today. A network proxy that enforces targets is a
    possible later step.
- **MCP servers.**
  - Existing MCP servers attach as tool sources. `oui mcp-host import upstreams.json` reads the
    user's current config.
  - On Linux, stdio servers start under `bwrap`:
    - the system is read-only;
    - the home folder is read-only, with `~/.ssh`, `~/.gnupg`, `~/.aws`, `~/.config/gh` and
      `~/.netrc` hidden;
    - their `cwd` and the allowed folders are read-write;
    - imported servers keep the network access they have today.
  - `oui mcp-host check` starts each one and reports the ones that fail.
  - **Servers that exist to reach the host** (for example `alterego`'s desktop control and
    `shell_exec`, and `rea-android`'s adb access) only work unsandboxed.
    - The user turns that on per server with `oui mcp-host unsandbox <name>`. The import never
      does it for them.
    - Unsandboxed servers are marked in `search` results, and their side-effect tools always ask.
  - **Servers the binary layer replaces** (`binbridge`, `binary-anything`) are imported but
    turned off, because they'd bypass the allowed-folder and sandbox rules. The user can turn them
    on.

### Skills

- **Saving.**
  - Any successful run can be saved, from the app, `oui skills save <run>`, or the MCP tool
    `save_skill`.
  - The model turns the run's code into a named function with typed parameters. Its recorded calls
    become fixtures.
- **Format.** One folder per skill, in the Agent Skills layout Claude Code uses:
  - `SKILL.md`: front matter with name and description, then usage;
  - `skill.ts`: the function;
  - `skill.test.ts`: replays the fixtures;
  - `fixtures/`.
- **Where they live.**
  - User skills: the data folder's `skills/`.
  - Project skills: `.oui/skills/` in any repo.
  - Both are plain files meant for git.
- **Using them.**
  - Skills appear in `search` and in the generated types (`skills.convert_to_gif({...})`).
  - Inside the sandbox, a skill runs as ordinary codemode code, so it obeys the same approvals and
    limits.
- **Keeping them honest.**
  - `oui skills test` replays every skill's fixtures.
  - A skill whose tools changed shape fails type-checking, and the user is told.

### Models

- **Endpoints.** Settings hold a list of named endpoints. Each has a name, an OpenAI-compatible base
  URL, a key, models, and a _passthrough_ flag.
  - Keys are stored in the OS keychain.
  - A built-in `local` endpoint is llama.cpp.
- **Routing.**
  - A `provider/model` id goes to the endpoint named `provider`.
  - The prefix is stripped before sending, unless the endpoint is passthrough (OpenRouter style).
- **Per-task models.** Chat, dashboard building, Autofix, interface drafting and skill saving each
  have a model setting. All except chat default to the chat model. Hosted and local can be mixed.
- **Local mode.**
  - The bundled `llama-server` starts on first use: `127.0.0.1`, a random port, a per-launch key.
    It stops with the engine.
  - The model file downloads on first use, after the user confirms its size.
  - The default model is chosen by the eval set.

### Thesys stand-in (adapter)

Thesys's packages call OpenUI Cloud through one interface, `CloudApi` (`request` / `send` /
`stream`, in `packages/server/src/core/http.ts`). The browser side calls it through
`react-headless`'s `OpenUICloudProvider`, which takes an `apiBaseUrl` and a `fetch`.

The engine answers those routes:

| Route                                                                              | Called from                                                                        | Local behavior                                                                                                                                                                                                           |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `POST /v1/dashboard/chat/completions` (plain and streamed)                         | `server/src/artifacts/dashboards/index.ts`                                         | See _Dashboards_                                                                                                                                                                                                         |
| `POST /v1/app/execute`                                                             | `server/src/interpreter/execute.ts`                                                | Runs a saved dashboard script in the codemode runner. `state` is a handle to the paused run, kept in memory until the run ends or its 60 s budget runs out                                                               |
| `POST /v1/autofix`                                                                 | `server/src/autofix/fix.ts`                                                        | Parse with lang-core, ask the Autofix model to fix the errors, re-parse, and return the `readCompletion` shape                                                                                                           |
| `/v1/artifacts…` (CRUD, list, `pin`, `unpin`, `share`, `unshare`, `query-results`) | `server/src/artifacts`, `react-headless/src/cloud/artifactStorage.ts`              | Stored in SQLite: versions, program, scripts, cached query results. Stream events (`reference`, `delta`, `step`, `end`, `error`) and polling tags work as `artifactStream.ts` expects. Sharing is stored but single-user |
| `/v1/conversations…`, `/items`                                                     | `server/src/conversations`, `react-headless/src/cloud/threadStorage.ts`            | Stored in SQLite, including codemode run items                                                                                                                                                                           |
| `POST /v1/frontend-tokens`                                                         | `server/src/frontend-token.ts`, `react-headless/src/cloud/frontendTokenManager.ts` | A fixed local token                                                                                                                                                                                                      |
| act-as fields                                                                      | `server/src/core/act-as.ts`                                                        | Accepted; one local user                                                                                                                                                                                                 |

- **Not used:** `observability-cloud` (`ingest.thesys.dev`).
- **Telemetry:** lang-core's install telemetry is off through its existing opt-out in every script
  and build. Its runtime telemetry is already opt-in and stays off.
- **The contract:** the tests in `packages/server/src/**/*.test.ts` and
  `packages/react-headless/src/cloud/__tests__`. The engine's contract tests run those clients
  against the engine.

### Dashboards

- **What Thesys's client sends:**
  - a config block from `generateSystemPrompt({ cloud: true })`: the marker `]]>openui:config\n`
    plus JSON;
  - the user's prompt;
  - tool results on later rounds.

  It expects `tool_calls` rounds carrying `artifact_id` / `artifact_version`, then a `stop`, while
  the program keeps generating into the artifact.

- **Local version:**
  - **The prompt:**
    - lang-core's open prompt (`generateSystemPrompt` without `cloud`, which covers `Query()`,
      `Mutation()`, tools and `$state`);
    - the copy from `dashboard-tools.ts`, which its own comment says holds all of the model's
      guidance;
    - the `artifact` part of the config block;
    - the caller's `instructions`;
    - a short codemode guide.
  - The build runs tool rounds, creates the artifact on the first round, then generates the program
    into it in the background. The program is validated with the lang-core parser, and Autofix
    runs once if it doesn't parse.
- **Data sources.**
  - Thesys's `defineDashboard` gets the engine's tools and skills through its `mcp` option: an
    in-process MCP client to the engine. Nothing in `packages/server` changes.
  - Only sources the user has turned on for dashboards are offered. Read-only MCP tools are on by
    default, binaries off.
  - **Small catalogs:** if the offered tools fit a token budget, their full schemas go into the
    config block.
  - **Large catalogs:** only names and first sentences go in, and scripts use `search` /
    `describe`.
- **Scripts are codemode code.** Any dashboard script can be saved as a skill.
- **Quality risk.** Thesys builds its real dashboard prompt on its servers, so ours is rebuilt. The
  eval set measures it.

### Chat

- **The loop.** A model loop in the engine (the AI SDK's `streamText` through the model router).
- **Tools the model gets:**
  - `codemode_search` / `codemode_describe` / `codemode_execute`;
  - `save_skill`;
  - `create_dashboard` / `edit_dashboard` / `get_dashboard` (from `dashboards.tools()`).
- **Prompt.** lang-core's `generateSystemPrompt` for the app's library, plus the codemode guide.
- **Codemode runs in chat.** Each run is a conversation item: code, calls, results and value. The
  chat shows it as a collapsible step with a _Save as skill_ button.

### Approvals

- **Defaults:**
  - Read-only tools run freely.
  - Binaries and tools with side effects ask once per chat: _Allow once_, _Allow for this chat_, or
    _Always allow_. Any tool can be set to always allow.
  - A saved dashboard asks once at save time for every tool it uses, then refreshes without asking.
    A dashboard that later reaches an unapproved tool shows an error with an _Approve_ button.
- **In `oui mcp`:**
  - The engine asks through MCP elicitation when the client supports it.
  - Otherwise it follows the policy file. Calls it doesn't allow fail with a message telling the
    model which tool needs approval and how the user grants it: `oui approve <tool>`, or
    always-allow in settings.
- **In `oui run`:** it asks in the terminal.

### Ways in

- **`oui mcp`**, a stdio MCP server with these tools:
  - `search`, `describe`, `execute` (the same surface as the user's gateway);
  - `save_skill` and `list_runs`.

  Claude Code points at it instead of the current `codemode` server, once the user chooses to
  switch.

- **CLI commands:**
  - `oui run <file|->`: type-check and run a script;
  - `oui bin add|import|list|test`;
  - `oui skills save|list|test`;
  - `oui mcp-host import`;
  - `oui approve`;
  - `oui eval`;
  - `oui check offline`.
- **Desktop app:**
  - A Tauri 2 shell (Rust, using the system web view) with a React + Vite renderer.
  - The engine runs as a Tauri sidecar and talks over stdio, using JSON-RPC that carries HTTP-style
    requests to the engine's fetch handler, with streamed bodies. No ports are open.
  - The renderer gives `OpenUICloudProvider` a `fetch` that goes over this channel, and the chat UI
    uses the same channel.
  - **Fallback:** if OpenUI's components look or behave wrong in Linux's WebKitGTK, switch the
    shell to Electron. The engine doesn't change.
- **Renderer:**
  - It starts from `templates/openui-self-hosted`'s chat UI, ported from Next.js routes to Vite.
  - Screens: chat, dashboards, skills (list, read, test), tools (sources, interfaces, review),
    runs and traces, settings (endpoints, workspace, approvals).
  - Generated pages can't load remote content. A setting turns it on for HTML views. As a result,
    intelligent-ui `HtmlView` pages that need a CDN won't run their scripts, and react-ui's Sources
    favicons don't show.

### Traces and evals

- **Traces.**
  - Every model call, codemode run and tool call is recorded as an OpenTelemetry span, using the
    GenAI conventions, in the local store.
  - The app shows them per chat and per run.
  - Exporting to an OTLP collector is opt-in.
- **Eval sets**, in `packages/oui-engine/evals`:
  - **dashboards:** about a dozen prompts against sample tools. Scored on whether the output
    parses, renders and returns data.
  - **codemode:** about twenty tasks over sample binaries (convert, extract, inspect), plus MCP
    tools. Scored on whether the task succeeds, how many type errors happen before it does, tokens
    and time.
  - Both run against one hosted model and the default local model.
- **Running them.** `oui eval` runs them locally. A change that lowers a score needs a written
  reason in the plan.

### Storage and folders

- The data folder (XDG on Linux, Application Support on macOS) holds:
  - `oui.db` (SQLite: runs, chats, artifacts, traces, approvals);
  - `skills/`;
  - models.
- The config folder holds `config.json` (endpoints without keys, tool sources, approvals policy)
  and `binaries/`.
- The config folder also holds `engagements/`, and the data folder holds `scope-audit.jsonl`.
- The workspace defaults to `~/OpenUI Workspace`. Other allowed folders are listed in config
  `folders`.

### Packaging and checks

- `oui` is built per platform with `bun build --compile`, and is usable on its own.
- The desktop app is built with the Tauri bundler (AppImage and .deb, then .dmg), with `oui` and
  `llama-server` as sidecars. The macOS build is unsigned for personal use.
- **`oui check offline`:**
  - launch against a stub model endpoint with all other traffic blocked;
  - run the chat, codemode, binary, skill, dashboard and Autofix flows;
  - fail on any other outbound request;
  - run the same check for local mode with no network.

  The user now has their own remote (`origin`), so these checks can also run in CI there as new
  workflow files named `.github/workflows/oui-*.yml`. Thesys has no files with those names, so
  syncs never conflict with them.

## Keep Thesys's code and its updates

- **Leave Thesys's packages alone.**
  - Don't edit `packages/*` (other than the new `packages/oui-engine`), `docs/`, `examples/` or
    `templates/`.
  - Any edit that can't be avoided goes in `planning/upstream-patches.md`. That includes the
    `pnpm-workspace.yaml` glob and the security fixes already on `main`.
- **Updates, by sync** (`main` has its own history, so `git pull upstream` refuses):
  - `planning/upstream-sync.json` records the last Thesys commit synced. It starts at `54e8cac`.
  - `apps/oui/scripts/sync-upstream.mjs` does the update:
    1. runs `git fetch upstream`;
    2. applies `git diff <last>..upstream/main --binary` with `git apply --3way --index`;
    3. stops for the user to resolve conflicts;
    4. commits `sync(upstream): thesysdev/openui <last>..<new>` and updates the record.
  - No fork, no branch, and no Thesys history in the user's repo.
  - Thesys is already five commits ahead of the import (up to `0532274`).
- **After every update**, run the contract tests, `oui eval` and `oui check offline`. A failing
  contract test means Thesys changed the protocol, and the fix goes in the stand-in.
  `planning/upstream-patches.md` says which conflicts to expect.
- **The engine uses Thesys's packages as `workspace:*`**, so updates reach it with no version bumps.

## Build order (rough sizes)

1. **Engine core and `oui mcp`: large.**
   - Store, codemode (types, search/describe, type-check, QuickJS, run log), binary layer
     (interfaces, `import`, allowed folders, bwrap), the scope gate, MCP host with
     `upstreams.json` import, the `oui mcp` server, `oui run`, and the upstream sync script.
   - `bin add` needs a model, so it moves to step 3.
   - **Exit:** Claude Code can use `oui mcp` for the user's existing tools and binaries, with the
     scope gate enforced. Host-reaching servers work once the user unsandboxes them.
2. **Durable runs, approvals and skills: medium.**
   - Replay, undo, the policy file, elicitation, skill save/test/search, `oui approve`.
3. **Models, stand-in, Autofix, dashboards: large.**
   - Model router, the stand-in routes with contract tests, dashboard prompt, evals, traces.
4. **Desktop app: medium to large.**
   - Tauri shell, sidecar channel, renderer port, skills/tools/runs screens, approvals UI, file
     cards.
5. **Local model: medium.** `llama-server` sidecar, download flow, eval-picked default.
6. **Packaging and checks: small to medium.** Bun compile, Tauri bundles, `oui check offline`,
   telemetry off.

Steps 1 to 3 need no UI and are tested under vitest.

## Left to the builder

- The TypeScript type-check setup (language service or a bundled `tsc` API) and how it caches.
- The QuickJS binding and how calls cross into it.
- The interface-file schema details, beyond the fields listed.
- The search ranking method. Start simple; embeddings only if evals show the need.
- The prompt wording and the catalog token budgets, as long as the evals pass.
- The default local model and the minimum hardware to recommend.
- UI layout, which follows the self-hosted template.
- Bundler, signing and identifier details.

## Calls made for the user

The user handed over the how. They can change any of these:

1. **Engine first:** one `oui` binary with three ways in.
2. **The stack:** a TypeScript engine compiled with Bun, and a Tauri desktop shell with Electron as
   the fallback.
3. **Code safety:** type-check before run, a QuickJS sandbox, and a bwrap / sandbox-exec sandbox
   for binaries.
4. **Skills:** stored in the Agent Skills folder layout, with recorded fixtures as tests.
5. **v1 scope:** no reports, slides, or web or image search.
6. **Files:** binaries are limited to the allowed folders: the workspace, the MCP client's roots,
   and the configured `folders`.
7. **Approvals:** read-only tools run freely, side effects ask once per chat, dashboards ask once at
   save time.
8. **Models:** named endpoints, with a model per task.
9. **Remote content:** blocked in generated pages by default.
10. **The name:** `oui` is a placeholder.
11. **Scope gate:** the user's engagement gate is ported, and nothing can override it.
12. **Host-reaching MCP servers:** they run unsandboxed only after the user says so per server.
    `binbridge` and `binary-anything` are imported turned off.
13. **Updates:** a sync script applies Thesys's changes to the user's own history.
