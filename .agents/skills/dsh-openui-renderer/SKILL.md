---
name: dsh-openui-renderer
description: Render every assistant response as live OpenUI (UILang) in dsh chat. Always load before replying - every final response must be one settled openui fence with root Stack and no prose outside it. Use charts, dashboards, tables, and Svelte components for all output. Gather real data with tools and never invent numbers.
---

# OpenUI Renderer (dsh skill)

A dsh chat turn can answer with a live dashboard, chart, or table. The agent
gathers the data with its tools, then emits the result as a settled fenced
block; the web UI renders the fence as live UI.

## Mandatory response format (deployment policy, 2026-12-14)

Every assistant reply in this deployment MUST be a single settled `openui`
fence containing only an OpenUI Lang program, with no prose or Markdown
outside the fence. This applies to text-only answers and confirmations too.
Wrap ordinary prose in `Card` + `TextContent`/`Markdown`; see
`$DSH_HOME/AGENTS.md` for the authoritative rule.

## Renderer status — read this first (2026-12-14)

- **Target library: the Svelte 112** (`~/openui-standalone/examples/app-frameworks/svelte/src/lib`,
  root `Stack`, 112 components in `openui-library.json`). The component list
  in this skill is that library. It is the deliverable of the OpenUI-in-dsh
  Phase 2 build (`~/workspace/custom-skills/openui-dsh-plugin/SKILL.md`).
- **Live renderer (2026-12-14):** the Svelte 112 bundle is active in the DSH
  chat. `/openui/openui-bundle.min.js` is the clean telemetry-free build, the
  chat client registers the OpenUIFence layer for `openui`/`oui`/`openui-lang`/
  `openui_lang`, and the workspace schema root is `Stack`.
- **The schema file in your workspace is always the truth for what renders
  today.** Before writing a program, read `openui-library.json` in the
  session workspace (`pc_read_file`). If its `root` is `Card`, the live
  renderer is the stock bundle: use only the names in that file — Svelte-only
  names (`MetricStat`, `DashboardCard`, `DataTable`, …) render EMPTY there
  (proven: `MetricStat(...)` → `parser/unknown-component`, Phase 1 slice 1).
  If its `root` is `Stack`, the Svelte renderer is live and the list below
  applies in full.
- `openui-library.json` copies: harness root
  `/home/celos/hyperpipe-dsh/deepseek-harness/openui-library.json` (Svelte 112
  schema, 122,772 B, root `Stack`). Read the workspace copy of the schema
  before writing a program.
- This file REPLACES the Dec 4-era skill of the same name. That version taught
  only the stock-84 catalog, said nothing about tools, data gathering, or the
  scope gate, and contradicted itself on the root (`Stack` in one example,
  `Card` in the rules). Its catalog is preserved in the stock
  `openui-library.json` and in the profile `personaPrefix`; nothing else of
  value was in it. One skill, one name, one source of truth: this file, in
  the harness repo at `.agents/skills/dsh-openui-renderer/SKILL.md` (branch
  `openui-dsh-plugin`, local only). It is also symlinked from
  `~/.agents/skills/dsh-openui-renderer` so sessions whose workspace is a
  different git repo (e.g. detection-tools) discover it too — the symlink is
  wiring only; the repo copy is canonical.

## How sessions discover this skill (verified in code, not assumed)

- Discovery is automatic: `packages/skill/skill-filesystem/src/index.ts`
  (`FileSystemSkillProvider.roots`) scans, for the session cwd,
  `<project-root>/.dsh/skills` and `<project-root>/.agents/skills`
  (project root = nearest ancestor with `.git`, else the cwd itself), plus
  the user roots `~/.dsh/skills` and `~/.agents/skills`, plus the
  agent-preset bundled skills dir. No profile registration is needed: the
  web + superagent composed configs already include the `skill-filesystem`
  and `tool-skill` providers (verified in `/tmp/dump-web-new.log`, the
  post-Phase-1 `--dump-config` output).
- A skill file MUST start with YAML frontmatter carrying `name` and
  `description` — without them it is silently ignored (same file, L822–832).
- The model sees an `<available_skills>` catalog (name + description per
  discovered skill) and loads the full text with the model-facing `skill`
  tool (`packages/skill/tool-skill/src/index.ts`: "Load the full instructions
  for a skill. Call it before acting on a task that names or clearly matches
  a skill in the session skill catalog."). The tool takes the exact skill
  name; an unknown name errors `SKILL_NOT_FOUND`.

## (a) Everything that can be done — the creation flow

1. **User asks** for a chart, dashboard, table, KPI view, or other visual
   answer — in the user's own words, the way Carlos asks in OpenUI
   standalone ("Show me a dashboard of …", "Chart … by …").
2. **Gather the data with tools.** Search the catalog for the tool that gets
   the data, execute it, read the live output. Never invent numbers, never
   round away detail, never silently substitute sample values. If a metric
   cannot be computed, say so in a `Caption` (do not fake it).
3. **Reconcile aggregates before finishing.** Count independently (a second
   `ss` / second query) and make the KPIs match the rows. Phase 1's proof
   turn shipped two wrong aggregates (distinct ports 37 vs measured 39;
   InetSim KPI 14 vs 17 listed) — the same error class the OpenUI checker
   loop was built to catch. A dashboard whose KPI disagrees with its own
   table is not done.
4. **Emit one settled fence.** The reply's visual answer is a single fenced
   block; the fence body is ONLY the OpenUI Lang program (no markdown, no
   prose inside the fence). One short sentence before/after the fence is
   allowed, but prefer the fence alone.
   ``````
   ```openui
   root = Stack([ ... ])
   ```
   ``````
   The fence language may also be `oui`, `openui-lang`, or `openui_lang`
   (all four keys registered by the fence layer, Phase 1 commit `0cac4871`).
   The renderer mounts when the message settles; while streaming it shows
   source. A fence pasted in a USER message shows as source — only
   assistant fences render (proven Phase 1).
5. **Root and shape (Svelte library).** Every program defines
   `root = Stack([...])`. Group related content in `Card`s with specific,
   human titles ("Revenue vs. expenses, last 12 months", not "Chart").
   Hierarchy: headline KPIs first, then the primary trend or comparison,
   then detail tables. One insight beats five.
6. **What a fence cannot do.** Fence actions are no-ops — dashboards,
   charts, and tables only. Do not promise interactivity, buttons that do
   things, or live updates. Do not nest `Stack` inside `Stack` directly.
   Arguments are positional in OpenUI Lang — check each component's argument
   order in `openui-library.json`, never guess it. (Stock-bundle trap,
   Phase 1 slice 1: `OverviewCardItem(top, bottom)` binds `top` to `id` —
   the same positional discipline applies here; the schema is the authority.)

## (b) All the tools that can be used

### Web / superagent sessions (:3080 web profile, :3082 superagent profile)

- These sessions run the **native dsh tool set** — they do NOT run the
  two-tool codemode surface. Gather data with the session's native tools
  (file reads, shell, search). The Phase 1 proof turn used native tools
  (`ss -ltnH`, process command lines, banner probes) and rendered a real
  dashboard — that is the working pattern here.
- Read-only file tools (`pc_read_file`, `pc_search_files`) read the schema
  file and workspace files. File use is READ-ONLY: never edit, create, or
  delete a file, and never create a schedule.
- The `skill` tool (above) loads this skill's full text when the task names
  or clearly matches it.

### Codemode sessions (DeepSeek harness lane, gateway :8091)

- The model sees exactly **two tools**: `search` and `execute`
  (gateway `CODEMODE_SURFACE`, `node-kit/gateway/gateway.mjs`).
  - `search(query)` — find tools in the tool catalog. ALWAYS search first
    when a task needs a tool — never call a tool from memory, never guess a
    tool name.
  - `execute(program)` — run a JavaScript program in a restricted sandbox.
    Catalog tools are callable as typed async functions inside it; native
    binaries are called as `run("name", ["arg", ...])` and return
    `{ stdout, stderr, exit_code }`. Only the program's return value comes
    back. The sandbox has no `require`, `process`, `fetch`, or `fs`.
  - Order of work: 1) search the catalog for the tool that gets the data.
    2) execute it to gather LIVE data. 3) read the schema file only if you
    need a component outside the inline schema. 4) write the program from
    the live data. If no dedicated tool exists for the data you need, gather
    it with execute anyway (e.g. read `/proc/net/tcp` for listening ports) —
    never answer that there is no data without trying.
- **The catalog is 5,333 native tools, live.** Receipt: gateway startup log
  (`~/.parrot-ai/run/gateway.log`): `upstream catalog = 0 tools; native
  catalog = 5333 tools (pack=0, host=5333, host-required=0)`, and
  `catalog-compact.json` (`count: 5333`, `tools` list length 5,333).
  Gateway: `http://127.0.0.1:8091` (POST `/mcp`, `/search`, `/execute`;
  GET `/health`, `/status`, `/surface`, `/full-catalog`, `/audit/verify`).
  Codemode sessions reach it as MCP tools `mcp__parrot__search` /
  `mcp__parrot__execute`.
- **The 109 upstream AlterEgo tools are DARK right now — do not use them.**
  Receipt, same gateway log: `upstream unavailable (upstream token
  unreadable at /tmp/ae-cm/token.txt (ENOENT))... continuing with the native
  catalog only`; AlterEgo `:8765` refuses connections. The bridge agent on
  Parrot is not running. Do not claim those tools work, and do not call a
  tool from memory that search did not return.
- **The scope gate is STILL ENFORCED. It was not removed. Do not claim it
  was.** Verified live 2026-12-05 01:54 CST by a direct gateway probe:
  `run("nmap", ["--version"])` was denied with `ScopeGate: "nmap" is an
  active tool and named no target, so scope cannot be verified. Nothing was
  run — zero packets sent.` (audit seq 1258). The gate lives in
  `node-kit/gateway/native.mjs` (`targetInScope` + `NativeRunner`): a tool
  that names no target is denied before anything runs; a target outside the
  verified engagements is denied the same way, with the denial receipted in
  the audit log. The live engagement is `local-host` (verified, expires
  2027-12-31, `~/.parrot-ai/run/engagements.json`): loopback + this host's
  local interface addresses, including `100.72.40.76`. Name a verified
  target or stay on this host; an unverified target is denied, zero packets.
- Never claim a tool ran or invent its output. If a call errors or times
  out, say so plainly and include the error.

## (c) What charts can be created — the Svelte 112, by group

Source: `openui-library.json.svelte` — `chatLibrary.schema.$defs`, 112
components, `properties` 112, root `Stack`. Counted firsthand from that file;
the groupings below are by function (the schema carries no group field).
The 44 names marked `*` are the inline core set (`INLINE_SCHEMA_COMPONENTS`
in `~/workspace/openui-phase2/stage/app/harness.ts`): their full definitions
ride inline in the profile instruction; every other component must be read
from `openui-library.json` in the workspace before use.

- **Root & layout (13):** `Stack*`, `Row*`, `Col*`, `Grid*`, `FlexRow*`,
  `Box*`, `Section*`, `Split`, `Spacer*`, `Divider*`, `Card*`,
  `Dashboard*`, `DashboardCard*`
- **KPI & metrics (12):** `Stat*`, `MetricStat*`, `Kpi*`, `Kpis*`,
  `KeyValue*`, `KeyValues*`, `Trend*`, `Progress*`, `ProgressBar*`,
  `Badge*`, `Goal`, `Timer`
- **Charts — 2D (18):** `Chart*`, `DataChart*`, `Bars*`, `TimeSeries`,
  `Donut*`, `SegmentedBar`, `Treemap`, `Waterfall`, `Distribution`,
  `Dumbbell`, `Intervals`, `SmallMultiples`, `Leaderboard`, `Funnel`,
  `Cohorts`, `Series`, `Marker`, `Reference`
- **Charts — 3D, maps & advanced (8):** `Bar3D`, `Scatter3D`, `Surface3D`,
  `GeoMap`, `PointMap`, `Heatmap`, `Scatter`, `Flow`
- **Tables (4):** `DataTable*`, `SimpleTable*`, `Table*`, `Column`
- **Text & content (17):** `TextContent*`, `Text*`, `Title*`, `Caption*`,
  `Markdown*`, `Code*`, `CodeBlock*`, `Link*`, `Icon*`, `Image*`, `Quote`,
  `Math`, `HtmlView`, `YouTube`, `Alert*`, `Celebration`, `States`
- **Forms & inputs (16):** `Form`, `Field`, `Input`, `TextArea`, `Select`,
  `DatePicker`, `DateRangeFilter`, `Checkbox`, `RadioGroup`,
  `SegmentedControl`, `Slider`, `Button*`, `IconButton`, `Pressable`,
  `CompareToggle`, `Label`
- **Filters (6):** `FilterBar`, `ChipFilter`, `SelectFilter`,
  `MultiSelectFilter`, `SearchFilter`, `PeriodPicker`
- **Views & structure (8):** `Carousel`, `Flashcard`, `Kanban`, `Timeline`,
  `StatusTimeline`, `List*`, `ListItem*`, `Popover`
- **SVG primitives (10):** `Svg`, `G`, `Rect`, `Circle`, `Ellipse`, `Line`,
  `Path`, `Polygon`, `Polyline`, `SvgText`

### Which chart for which question (the library's own rules)

From `promptOptions.additionalRules` in
`~/openui-standalone/examples/app-frameworks/svelte/src/lib/library.ts`:

- Comparison across categories → `Bars`; change over time → `TimeSeries`
  (or `Line`); composition → `Donut` or `SegmentedBar`; ranking →
  `Leaderboard`; correlation → `Scatter`. Do not use a pie for more than six
  slices. For periods such as weeks or months, use `TimeSeries` with type
  `"bar"`. `Chart` takes `type` `"bar" | "line" | "pie" | "doughnut"`.
- `Bars` groups several series side by side, or stacks them (stacked
  `"percent"` for each part's share). `Donut` is for ≤8 flat parts; `Treemap`
  is part-to-whole with many parts or a hierarchy. `Bar3D` is the showpiece
  rotating 3D bar chart over two categories (WebGL).
- Dashboard composition: a `Dashboard` holding a `FilterBar` and 2–3
  `Section`s of `Row`s of `DashboardCard`s — one primary visual per card.
  `Kpis` strips of `Kpi` tiles carry headline numbers; every `Kpi` needs a
  label, a value, a format preset (`number`, `compact`, `currency-compact`,
  `percent`, …) and — when the data supports it — a `previous` value so the
  change shows.
- Tables: `Table` for rich dashboard grids (typed columns: number, delta,
  badge, sparkline, progress, person); `DataTable` for simple string grids;
  `SimpleTable` when cells contain components like `Badge`. Cap tables at
  the 8–12 most relevant rows, sorted by what matters.

## Final verification (before finishing a turn)

1. Every number traces to tool output, the user's data, or the user's own
   message — nothing invented, nothing from a sample.
2. Aggregates reconcile: KPIs match the table rows match an independent
   recount.
3. The fence body is only the OpenUI Lang program; `root = Stack([...])`
   is defined; every referenced name is defined and reachable from root.
4. Every component used exists in the `openui-library.json` the workspace
   currently holds — the live renderer's schema, not this skill's list, is
   the final authority while the stock bundle is still live.
