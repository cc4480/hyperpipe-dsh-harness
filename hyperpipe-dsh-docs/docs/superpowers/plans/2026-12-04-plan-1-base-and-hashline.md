# Plan 1 of 7: Base and Hashline — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A building, fully independent project made from the `dsh` 0.2.3-alpha.3 source (fresh git history, `main` only, no upstream), a recorded v0.3 Python baseline, and a native `dsh` package `@deepseek-ai/dsh-tool-fs-hashline` providing `pc_read_file`, `pc_search_files` and `pc_edit_hashline` with v0.3-compatible `LINE#HASH` anchors.

**Architecture:** One new tool package in `dsh`'s `fs` group. Pure modules (hashing, edit planning) carry the v0.3 logic and are tested against golden vectors produced by the Python reference. The tool layer reads and writes only through `ctx.fs` with version-guarded writes, searches through `dsh-tool-fs-search`'s exported ripgrep helpers, and spawns syntax checks through `ctx.subprocess`.

**Tech Stack:** TypeScript (strict, ESM), Cordis plugins, vitest, pnpm 11.28.5, Node 24.22.3, `@noble/hashes` (already in the lockfile) for BLAKE2b.

**Spec:** `~/hyperpipe-dsh/docs/superpowers/specs/2026-12-04-hyperpipe-dsh-design.md`

**Roadmap (each plan is written after the previous one lands, against the code as it then stands):**
1. Base and Hashline (this plan)
2. MCP 2026-07-28 bridge gate (`mcp-client`, `spill` handles)
3. Context: frozen prefix, epoch masking, untrusted-output wrapping
4. Python code runner `ptc-runtime-python` and warm pools
5. Code Mode router and Python presentation
6. Speculator (sPTC, DAG, PASTE) and replay/rollback
7. Superagent moved in natively; app runs a real task with DeepSeek

## Global Constraints

- All work in `~/hyperpipe-dsh/deepseek-harness`, an independent repository: one branch, `main`; no git remote; never create branches. Its first commit is the `dsh-v0.2.3-alpha.3` (`841f76d3c5`) source.
- Every shell runs Node 24.22.3: prefix commands with `source ~/.nvm/nvm.sh && nvm use 24.22.3 >/dev/null &&`. Node 22 crashes pnpm here.
- Follow `deepseek-harness/AGENTS.md`: strict TypeScript, ESM, `.ts` in local imports, JSDoc on every export, registrations through `ctx.effect()`/registry disposers, expected failures as `HarnessError` subclasses with stable codes, tunables as validated `Config` fields, no `as unknown`, files end with one newline, no comments that restate code.
- Never edit `dsh` core loop or other packages' behavior in this plan. Wiring files (tsconfig paths and references, product package policy, generated catalogs) are the only edits outside the new package.
- Hashes are byte-compatible with `hyperpipe_mcp3/hashline.py`: BLAKE2b with a 4-byte digest over the UTF-8 line with trailing `\r`/`\n` characters stripped; the digest read as a big-endian unsigned 32-bit integer; for each of `hashLen` characters take `ALPHABET[value & 0xF]` then shift right 4; `ALPHABET = "ZPMQVRWSNKTXJBYH"`; default `hashLen` 2.
- Error messages keep v0.3's bracket tags at the start (`[E_STALE_ANCHOR]`, `[E_INVALID_PATCH]`, `[E_NOOP_LOOP]`, `[E_FILE_CHANGED]`) so prompts and the later watchdog match them.
- Python reference stays untouched at `~/hyperpipe-dsh/hyperpipe-mcp3-v0.3/`; run any Python against it with `python3 -I`.
- No API keys or credentials anywhere in this plan.

## Review Focus

1. **CRLF files** — an edit to a file with `\r\n` endings keeps `\r\n` on every line (v0.3 silently converts to `\n`). Test in Task 4.
2. **Comment lines that look like anchors** — a replacement line such as `# TODO: fix` or `#!/usr/bin/env python3` is accepted; only lines matching `^\s*\d+#[ZPMQVRWSNKTXJBYH]+: ` or starting with `+++ `, `--- `, `@@ ` are rejected (v0.3's `"#" in ln[:8] and ": " in ln[:12]` rejects ordinary comments). Test in Task 4.
3. **Overlapping edits** — two edits whose line ranges overlap in one call are rejected with `[E_INVALID_PATCH]` before anything is written (v0.3 applies them and corrupts the file). Test in Task 4.
4. **Search anchors equal read anchors** — for the same file, the anchor `pc_search_files` returns for a line equals the one `pc_read_file` returns, including lines longer than the grep preview limit (hash the full line, then preview) and files with CRLF; a non-UTF-8 line gets `anchor: null`. Test in Task 6.
5. **Relative paths from search** — the workdir-relative `path` a search result returns is accepted as-is by `pc_edit_hashline` and `pc_read_file`. Test in Task 7.

---

### Task 1: Workspace, branch and toolchain

**Files:**
- Create: `~/hyperpipe-dsh/.gitignore`
- Create: `~/hyperpipe-dsh/README.md`

**Interfaces:**
- Produces: `deepseek-harness` as an independent repository on `main`; a built tree (`pnpm run build` exit 0) every later task builds on; `~/hyperpipe-dsh` as its own git repo holding `docs/` and the plans.

- [ ] **Step 1: Make the umbrella a git repo for docs only**

`.gitignore` contains exactly `deepseek-harness/`, `dsh-superagent-prototype/`, `hyperpipe-mcp3-v0.3/`. `README.md` is three lines: project name "HyperPipe v0.3 on DeepSeek Harness", a link to the spec, a link to `docs/superpowers/plans/`.

Run: `cd ~/hyperpipe-dsh && git init -b main && git add .gitignore README.md docs && git commit -m "docs: HyperPipe dsh design and plan 1"`
Expected: one commit; `git status` clean.

- [ ] **Step 2: Make the dsh source an independent repository**

Run: `cd ~/hyperpipe-dsh/deepseek-harness && git checkout -q dsh-v0.2.3-alpha.3 && git status --porcelain | wc -l`
Expected: `0` (clean tree at the release). Then write `IMPORT.md` at the repo root: source `https://github.com/deepseek-ai/deepseek-harness`, tag `dsh-v0.2.3-alpha.3`, commit `841f76d3c56…` (full hash from `git rev-parse HEAD`), import date, and one line: "Independent project; later dsh releases are imported by diffing against this version." Then replace the history:

Run: `rm -rf .git && git init -b main && git add -A && git commit -q -m "import: dsh 0.2.3-alpha.3 source" && git remote -v | wc -l && git branch`
Expected: `0` remotes, `* main` only. Hooks (`lefthook.yml`) install on `pnpm install` in Step 3; if one rejects this import commit, record it in `IMPORT.md` rather than bypassing it.

- [ ] **Step 3: Install with Node 24**

Run: `source ~/.nvm/nvm.sh && nvm use 24.22.3 >/dev/null && cd ~/hyperpipe-dsh/deepseek-harness && corepack enable && pnpm -v && pnpm install --frozen-lockfile`
Expected: `11.28.5`, then install exits 0. If corepack cannot write its shim, use `npx -y pnpm@11.28.5` in place of `pnpm` for this and every later command and note it in the umbrella README.

- [ ] **Step 4: Build the untouched tree**

Run: `source ~/.nvm/nvm.sh && nvm use 24.22.3 >/dev/null && cd ~/hyperpipe-dsh/deepseek-harness && pnpm run build`
Expected: exit 0. A failure here is upstream's, not ours: record the failing step and output in the umbrella README under "Known base issues" and stop for the user before Task 3.

- [ ] **Step 5: Commit the README note if any**

Run: `cd ~/hyperpipe-dsh && git add README.md && git commit -m "docs: record base build" || true`

### Task 2: Python reference baseline

**Files:**
- Create: `~/hyperpipe-dsh/docs/reference-baseline.md`

**Interfaces:**
- Produces: the recorded v0.3 test output and confinement mode later plans compare against.

- [ ] **Step 1: Run the v0.3 suite**

Run: `cd /tmp/claude-1000/s/389098737275/scratchpad && python3 -I ~/hyperpipe-dsh/hyperpipe-mcp3-v0.3/test_full_harness_v03.py 2>&1 | tail -40`
Expected: the suite's own pass summary (blueprint states 14/14). If the script needs its own directory on `sys.path`, run it as `python3 -I -c "import sys,runpy; sys.path.insert(0, '<ref dir>'); runpy.run_path('<ref dir>/test_full_harness_v03.py', run_name='__main__')"`.

- [ ] **Step 2: Record confinement mode**

Run: `python3 -I -c "import sys; sys.path.insert(0, '/home/celos/hyperpipe-dsh/hyperpipe-mcp3-v0.3'); from hyperpipe_mcp3.sandbox_os import detect_confinement_mode; print(detect_confinement_mode())"`
Expected: `os_bwrap_unshare_net`. If the function name differs, find it with `grep -n "def detect" hyperpipe_mcp3/sandbox_os.py`.

- [ ] **Step 3: Write `reference-baseline.md`**

Contents: date, Python version, the pass/fail summary lines verbatim, confinement mode, and the golden hash vectors below (they are used by Task 3):

```
""                               -> RM
"def foo():"                     -> KT
"    return 1"                   -> MW
"x = eval(user)  # TODO: fix"    -> HZ
"héllo wörld"                    -> YJ
"line with trailing\r\n"         -> XV
"\t\tindent"                     -> JX
format_hashline("a\nb\n\nc\n")   -> " 1#RR: a\n 2#PR: b\n 3#RM: \n 4#KJ: c"
```

- [ ] **Step 4: Commit**

Run: `cd ~/hyperpipe-dsh && git add docs/reference-baseline.md && git commit -m "docs: v0.3 reference baseline"`

### Task 3: Package skeleton and hash core

**Files:**
- Create: `packages/fs/tool-fs-hashline/package.json`, `tsconfig.json`, `src/index.ts`, `src/hash.ts`, `locale/en.json`, `README.md`
- Modify: `tsconfig.base.json` (paths entry), `tsconfig.host.json` (reference), `scripts/product-package-policy.ts` (classification)
- Test: `packages/fs/tool-fs-hashline/tests/hash.spec.ts`

(All paths in Tasks 3–8 are relative to `~/hyperpipe-dsh/deepseek-harness`.)

**Interfaces:**
- Produces (from `src/hash.ts`, re-exported by `src/index.ts`):
  - `HASH_ALPHABET = 'ZPMQVRWSNKTXJBYH'`
  - `lineHash(text: string, hashLen?: number): string`
  - `splitLines(content: string): { lines: string[]; eol: '\n' | '\r\n'; trailingNewline: boolean }` — splits on `\n` only (ripgrep's line numbering), strips one `\r` before each `\n`; `eol` is `'\r\n'` when the first line break is CRLF.
  - `joinLines(parts: { lines: readonly string[]; eol: '\n' | '\r\n'; trailingNewline: boolean }): string`
  - `formatHashline(lines: readonly string[], options?: { hashLen?: number; firstLine?: number; totalLines?: number }): string` — row `${String(n).padStart(width)}#${hash}: ${text}` joined by `\n`, `width = max(2, String(totalLines ?? lines.length).length)`.
  - `parseAnchor(anchor: string): { line: number; hash: string }` — throws `HashlineError` code `HASHLINE_INVALID_PATCH` with message starting `[E_INVALID_PATCH] Expected LINE#HASH anchor` when there is no `#` or the line part is not a positive integer.
  - `class HashlineError extends HarnessError` with `code: HashlineErrorCode`, `type HashlineErrorCode = 'HASHLINE_STALE_ANCHOR' | 'HASHLINE_INVALID_PATCH' | 'HASHLINE_NOOP_LOOP' | 'HASHLINE_FILE_CHANGED'`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest'
import { formatHashline, joinLines, lineHash, parseAnchor, splitLines } from '@deepseek-ai/dsh-tool-fs-hashline'

describe('hash core (v0.3 golden vectors)', () => {
  it.each([
    ['', 'RM'], ['def foo():', 'KT'], ['    return 1', 'MW'],
    ['x = eval(user)  # TODO: fix', 'HZ'], ['héllo wörld', 'YJ'],
    ['line with trailing\r\n', 'XV'], ['\t\tindent', 'JX'],
  ])('lineHash(%j) = %s', (line, hash) => {
    expect(lineHash(line)).toBe(hash)
  })
  it('formats like format_hashline', () => {
    const { lines } = splitLines('a\nb\n\nc\n')
    expect(formatHashline(lines)).toBe(' 1#RR: a\n 2#PR: b\n 3#RM: \n 4#KJ: c')
  })
  it('round-trips CRLF and a missing trailing newline', () => {
    for (const text of ['a\r\nb\r\n', 'a\nb', '', 'x\n']) expect(joinLines(splitLines(text))).toBe(text)
    expect(splitLines('a\r\nb\r\n')).toEqual({ lines: ['a', 'b'], eol: '\r\n', trailingNewline: true })
  })
  it('pads to the total line count when formatting a window', () => {
    expect(formatHashline(['z'], { firstLine: 100, totalLines: 120 }).startsWith('100#')).toBe(true)
  })
  it('parses anchors and rejects malformed ones', () => {
    expect(parseAnchor('12#KT')).toEqual({ line: 12, hash: 'KT' })
    expect(() => parseAnchor('12')).toThrow(/^\[E_INVALID_PATCH\]/)
    expect(() => parseAnchor('x#KT')).toThrow(/^\[E_INVALID_PATCH\]/)
  })
  it('honours hashLen up to 8', () => {
    expect(lineHash('def foo():', 4)).toHaveLength(4)
    expect(lineHash('def foo():', 4).slice(0, 2)).toBe('KT')
  })
})
```

- [ ] **Step 2: Create the package skeleton so the import resolves**

`package.json` mirrors `packages/fs/tool-str-replace-editor/package.json` (same version `0.2.3-alpha.3`, fields, `exports`, `files`, `publishConfig`, `repository.directory: packages/fs/tool-fs-hashline`), name `@deepseek-ai/dsh-tool-fs-hashline`, description "Model-facing LINE#HASH read, search and edit tools over the Harness filesystem service". Peer and dev dependencies: those of `tool-str-replace-editor` plus `@deepseek-ai/dsh-tool-fs-search`, `@deepseek-ai/dsh-subprocess`, `@deepseek-ai/dsh-llm`; dependency `@noble/hashes` at the lockfile's `2.4.0`. `tsconfig.json` mirrors the editor's with references added for `../tool-fs-search`, `../../subprocess/subprocess`, `../../llm/llm`. Add `"@deepseek-ai/dsh-tool-fs-hashline": ["./packages/fs/tool-fs-hashline/src"]` to `tsconfig.base.json` paths and `{ "path": "./packages/fs/tool-fs-hashline" }` to `tsconfig.host.json`. Add to `scripts/product-package-policy.ts`: `'packages/fs/tool-fs-hashline': { category: 'optional', reason: 'HyperPipe LINE#HASH editing tools, enabled by the HyperPipe profile.' }`. `locale/en.json`: `{"meta":{"title":"Hashline editing tools","description":"Read, search, and edit files by LINE#HASH anchors through the filesystem service."}}`. `README.md`: one paragraph on what the three tools do, plus the bilingual files the doc gate demands (Task 8 runs that gate). Then `pnpm install` to link.

- [ ] **Step 3: Run the test to verify it fails**

Run: `source ~/.nvm/nvm.sh && nvm use 24.22.3 >/dev/null && pnpm exec vitest run packages/fs/tool-fs-hashline/tests/hash.spec.ts`
Expected: FAIL — `lineHash` is not exported.

- [ ] **Step 4: Implement `src/hash.ts`**

`lineHash` uses `blake2b(utf8Bytes, { dkLen: 4 })` from `@noble/hashes/blake2.js` (check the export path in `node_modules/@noble/hashes/package.json`), strips trailing `[\r\n]+`, reads the 4 bytes big-endian, and applies the alphabet rule from Global Constraints. `hashLen` outside `1..8` throws `RangeError`. `HashlineError` is constructed the way `FsError` builds its `HarnessError`.

- [ ] **Step 5: Run the test to verify it passes**

Run: same command as Step 3. Expected: PASS, 12 tests.

- [ ] **Step 6: Commit**

```bash
git add packages/fs/tool-fs-hashline tsconfig.base.json tsconfig.host.json scripts/product-package-policy.ts pnpm-lock.yaml
git commit -m "feat(tool-fs-hashline): v0.3-compatible LINE#HASH core"
```

### Task 4: Edit planner

**Files:**
- Create: `packages/fs/tool-fs-hashline/src/edit.ts`
- Test: `packages/fs/tool-fs-hashline/tests/edit.spec.ts`

**Interfaces:**
- Consumes: `splitLines`, `joinLines`, `lineHash`, `parseAnchor`, `HashlineError` (Task 3).
- Produces:
  - `type HashlineEdit = { op?: 'replace' | 'insert_after' | 'delete'; pos: string; end_pos?: string; lines?: readonly string[] }` (`op` defaults to `replace`, `end_pos` to `pos`, `lines` to `[]`; field names match v0.3 so model programs transfer).
  - `planHashlineEdits(content: string, edits: readonly HashlineEdit[], hashLen?: number): { content: string; changed: boolean }` — pure; validates every edit against the original before applying any; applies bottom-up.

- [ ] **Step 1: Write the failing tests**

Build anchors with `lineHash` from the fixture's lines. Cases and assertions:

```ts
// fixture: 'def a():\n    return 1\n\ndef b():\n    return 2\n'
it('replaces a single line', ...)        // pos 2#.. lines ['    return 10'] -> line 2 changed, changed: true
it('replaces a range', ...)              // pos 4#.., end_pos 5#.. -> two lines become one
it('inserts after', ...)                 // op insert_after pos 1#.. -> new line 2
it('deletes', ...)                       // op delete pos 3#.. -> blank line gone
it('applies several edits bottom-up against original numbering', ...) // edit line 1 and line 4 in one call
it('rejects a stale hash with nothing applied', ...)   // pos '2#ZZ' -> throws /^\[E_STALE_ANCHOR\] Line 2 changed/
it('rejects a stale end hash', ...)                     // -> /^\[E_STALE_ANCHOR\] End line/
it('rejects out-of-bounds ranges', ...)                 // pos 9#.. -> /^\[E_STALE_ANCHOR\] Anchor range/
it('rejects diff and hashline prefixes in new lines', ...) // '+++ a', '@@ -1 +1 @@', ' 2#KT: x' -> /^\[E_INVALID_PATCH\]/
it('accepts comment lines that only look like anchors', ...) // '# TODO: fix', '#!/usr/bin/env python3' -> changed: true   (Review Focus 2)
it('rejects overlapping ranges', ...)    // edits 2..3 and 3..4 -> /^\[E_INVALID_PATCH\] Overlapping/   (Review Focus 3)
it('rejects an unknown op', ...)         // op 'move' -> /^\[E_INVALID_PATCH\] Unsupported hashline op/
it('keeps CRLF endings', ...)            // 'a\r\nb\r\n' replace line 1 -> 'z\r\nb\r\n'   (Review Focus 1)
it('keeps a missing trailing newline', ...) // 'a\nb' -> result has no trailing '\n'
it('reports an identical result as unchanged', ...) // replace line with itself -> changed: false
```

- [ ] **Step 2: Run to verify failure**

Run: `pnpm exec vitest run packages/fs/tool-fs-hashline/tests/edit.spec.ts` (with the Node 24 prefix). Expected: FAIL — `planHashlineEdits` not exported.

- [ ] **Step 3: Implement `planHashlineEdits` in `src/edit.ts`**

Prefix rule: reject a new line when it starts with `+++ `, `--- ` or `@@ `, or matches `/^\s*\d+#[ZPMQVRWSNKTXJBYH]+: /`. Overlap: two edits overlap when their `[start, end]` ranges intersect; `insert_after` occupies `[end, end]`. Messages keep v0.3 wording after the tag: `Line ${n} changed; re-read file before editing.`, `End line ${n} changed; re-read file before editing.`, `Anchor range ${pos}..${end_pos} out of bounds (file has ${n} lines).`, `Patch contains diff/hashline prefixes; send literal code.`. Export from `src/index.ts`.

- [ ] **Step 4: Run to verify pass**

Expected: PASS, 15 tests.

- [ ] **Step 5: Commit**

```bash
git add packages/fs/tool-fs-hashline
git commit -m "feat(tool-fs-hashline): validated bottom-up edit planner"
```

### Task 5: `pc_read_file`

**Files:**
- Create: `packages/fs/tool-fs-hashline/src/read.ts`, `src/paths.ts`
- Modify: `packages/fs/tool-fs-hashline/src/index.ts` (plugin `apply`, `Config`)
- Test: `packages/fs/tool-fs-hashline/tests/read.spec.ts`

**Interfaces:**
- Consumes: Task 3 exports.
- Produces:
  - `resolveToolPath(ctx: Context, path: string, exec: ToolExecution): Promise<FsTarget>` in `src/paths.ts` — rejects an empty string with `ToolArgsError`; an absolute path resolves as given; a relative path resolves against `ctx.workingDirectory.ensure(exec.agent, exec.signal)` (or `process.cwd()` with no agent), the same workdir `runRipgrep` uses.
  - Plugin: `name = 'tool-fs-hashline'`, `inject` = `['tools', 'fs', 'subprocess']` plus every service `tool-fs-search`'s plugin injects for `runRipgrep` (check its `inject` export), `interface Config { hashLen?: number; maxOutputChars?: number; diagnosticsTimeoutMs?: number; maxNoopEdits?: number; previewChars?: number }`, schema defaults `hashLen: 2`, `maxOutputChars: 16_000`, `diagnosticsTimeoutMs: 2_000`, `maxNoopEdits: 3`, `previewChars: 1_500`; invalid values throw at load like `tool-str-replace-editor`'s `apply`.
  - Tool `pc_read_file`, parameters `path: string (required)`, `offset?: integer` (1-based, default 1), `limit?: integer`; canonical value `{ path: string; totalLines: number; offset: number; lines: { line: number; anchor: string; text: string }[]; truncated: boolean }`; `render` returns `formatHashline` of the window; `presentCall` is a generic card `kind: 'read'` with `locations: [{ path }]`.

- [ ] **Step 1: Write the failing tests**

Set up the context exactly like `packages/fs/tool-str-replace-editor/tests/tools.spec.ts` (`setup()`, `agent()`, `executeToolFixture`), registering this plugin in place of the editor. Assertions:

```ts
it('registers pc_read_file', ...)                    // ctx.tools.get('pc_read_file') defined
it('returns anchored lines matching lineHash', ...)   // file 'def foo():\n    return 1\n' -> lines[0] = { line: 1, anchor: '1#KT', text: 'def foo():' }, totalLines 2
it('renders format_hashline text', ...)               // text(result) === ' 1#KT: def foo():\n 2#MW:     return 1'
it('windows with offset and limit', ...)              // 120-line file, offset 100 limit 2 -> lines[0].line 100, render starts '100#'
it('truncates past maxOutputChars by whole lines', ...) // maxOutputChars 50 -> truncated true, render ends with a line, not mid-line
it('reads a workdir-relative path', ...)              // path 'src/a.py' under the agent cwd resolves
it('fails on a missing file with FS_NOT_FOUND', ...)
it('emits fs/observed with the read version', ...)    // listener receives kind 'present'
```

- [ ] **Step 2: Run to verify failure** — Expected: FAIL, tool not registered.

- [ ] **Step 3: Implement** `src/paths.ts`, `src/read.ts` and the plugin `apply` registering `pc_read_file` with `defineTool`. Stat, read, and emit `fs/observed` the way `viewPath` in the editor does.

- [ ] **Step 4: Run to verify pass** — Expected: PASS, 8 tests.

- [ ] **Step 5: Commit** — `git commit -m "feat(tool-fs-hashline): pc_read_file"`

### Task 6: `pc_search_files`

**Files:**
- Create: `packages/fs/tool-fs-hashline/src/search.ts`
- Modify: `packages/fs/tool-fs-hashline/src/index.ts`
- Test: `packages/fs/tool-fs-hashline/tests/search.spec.ts`

**Interfaces:**
- Consumes: from `@deepseek-ai/dsh-tool-fs-search`: `parseGrepArgs`, `buildGrepCommand`, `runRipgrep`, `parseGrepMatches`, `toWorkdirRelative`, `previewLine`, `GREP_MAX_MATCHES`, `GREP_MAX_LINE_BYTES`, `RAW_OUTPUT_MAX_BYTES`, `SEARCH_GRACE_MS`, `SEARCH_STDERR_MAX_BYTES`, `SEARCH_TIMEOUT_MS`; `lineHash` (Task 3).
- Produces: tool `pc_search_files`, parameters identical to native `grep` (`pattern` required, `path?`, `include?`); canonical value `{ matches: { path: string; line: number; anchor: string | null; text: string }[]; truncated: boolean }` (field `matches` is what the later PASTE pre-reader consumes); `render` groups by file: the path line, then `  ${anchor ?? line}: ${text}` rows; `timeoutMs` = `SEARCH_TIMEOUT_MS`.

- [ ] **Step 1: Write the failing tests**

```ts
it('returns anchors equal to pc_read_file anchors', ...)  // same file, every match.anchor === read lines[match.line-1].anchor   (Review Focus 4)
it('hashes long lines in full before previewing', ...)    // 5000-char line: anchor === lineHash(fullLine), text.length <= GREP_MAX_LINE_BYTES + marker
it('hashes CRLF lines like the reader', ...)              // CRLF file: anchors equal read anchors
it('gives non-UTF-8 lines a null anchor', ...)            // file with byte 0xff in a matching line -> anchor null
it('returns workdir-relative paths', ...)                 // match.path === 'src/a.py'
it('caps at GREP_MAX_MATCHES with truncated true', ...)
it('returns an empty list when nothing matches', ...)     // { matches: [], truncated: false }
```

- [ ] **Step 2: Run to verify failure** — Expected: FAIL.

- [ ] **Step 3: Implement** with the native helpers in the order `parseGrepArgs` → `buildGrepCommand` → `runRipgrep` → `parseGrepMatches`; hash `match.line` (full text from `rg --json`) before `previewLine`; a match whose line is the `(line is not valid UTF-8)` placeholder gets `anchor: null`.

- [ ] **Step 4: Run to verify pass** — Expected: PASS, 7 tests.

- [ ] **Step 5: Commit** — `git commit -m "feat(tool-fs-hashline): pc_search_files"`

### Task 7: `pc_edit_hashline` with diagnostics, no-op guard and snapshots

**Files:**
- Create: `packages/fs/tool-fs-hashline/src/edit-tool.ts`, `src/diagnostics.ts`, `src/snapshots.ts`
- Modify: `packages/fs/tool-fs-hashline/src/index.ts`
- Test: `packages/fs/tool-fs-hashline/tests/edit-tool.spec.ts`, `tests/diagnostics.spec.ts`

**Interfaces:**
- Consumes: `planHashlineEdits`, `HashlineEdit` (Task 4); `resolveToolPath` (Task 5); `formatHashline`, `splitLines` (Task 3).
- Produces:
  - `quickDiagnostics(ctx: Context, displayPath: string, content: string, exec: ToolExecution, timeoutMs: number): Promise<string[]>` — `.py`: spawn through `ctx.subprocess` (same spawn pattern as `runRipgrep`) `python3 -I -c` with the program below, content on stdin, and return `[\`SyntaxError line ${n}: ${msg}\`]` from its output; `python3` missing or the timeout reached returns `[]`. `.json`: `JSON.parse` in process, failure returns `[\`SyntaxError: ${message}\`]`. Other suffixes return `[]` in this plan; TypeScript/JavaScript diagnostics through `dsh`'s `lsp` package come with plan 5, where Code Mode needs them.

    ```python
    import ast,sys
    try: ast.parse(sys.stdin.read())
    except SyntaxError as e: print(f"{e.lineno}\t{e.msg}")
    ```
  - `type SnapshotId = Branded<'HashlineSnapshotId'>`; `class HashlineSnapshots` with `record(target: FsTarget, before: string, afterVersion: FsVersion): SnapshotId` and `revert(id: SnapshotId, signal: AbortSignal): Promise<void>` — writes `before` back with `{ kind: 'replaceIfVersion', version: afterVersion }`; a file changed since the edit fails with `[E_FILE_CHANGED]`; an unknown id throws `HashlineError` `HASHLINE_INVALID_PATCH`. Registered as the Cordis service `ctx.hashlineSnapshots` (declaration-merged), in memory for this plan; plan 6 makes it durable.
  - Tool `pc_edit_hashline`, parameters `path: string (required)`, `edits: array of { op?: enum replace|insert_after|delete, pos: string (required), end_pos?: string, lines?: string[] }` (required, non-empty); canonical value `{ path: string; changed: boolean; diagnostics: string[]; snapshotId: string | null; preview: string }` where `preview` is `formatHashline` of the new content cut to `previewChars`; `presentCall` is a generic card `kind: 'edit'` with `locations`.

- [ ] **Step 1: Write the failing tests**

```ts
// edit-tool.spec.ts
it('edits by anchor and returns diagnostics and a preview', ...) // changed true, diagnostics [], preview starts ' 1#'
it('catches a Python SyntaxError in the same call', ...)        // edit makes 'def f(:' -> diagnostics[0] matches /^SyntaxError line 1:/  (skip when python3 is absent)
it('reports stale anchors without writing', ...)                 // file bytes unchanged after /^\[E_STALE_ANCHOR\]/
it('fails with [E_FILE_CHANGED] when the file moves between read and write', ...) // fs/edit-intent waterfall returns an older version -> /^\[E_FILE_CHANGED\]/, code HASHLINE_FILE_CHANGED
it('blocks the third identical no-op edit on a file', ...)       // 1st and 2nd: changed false; 3rd: /^\[E_NOOP_LOOP\]/ code HASHLINE_NOOP_LOOP
it('resets the no-op count after a real edit', ...)
it('accepts the relative path a search returned', ...)           // pc_search_files then pc_edit_hashline with match.path   (Review Focus 5)
it('reverts to the exact pre-edit text', ...)                    // ctx.hashlineSnapshots.revert(snapshotId) -> bytes equal original, CRLF included
it('refuses to revert over a later change', ...)                 // edit, external write, revert -> /^\[E_FILE_CHANGED\]/
it('respects a read-only sandbox', ...)                          // sandboxMode 'read-only' -> FS_SANDBOX_DENIED, like the editor's test
// diagnostics.spec.ts
it('returns [] for valid Python, a message for invalid', ...)
it('checks JSON in process', ...)
it('returns [] for unknown suffixes', ...)
```

- [ ] **Step 2: Run to verify failure** — Expected: FAIL.

- [ ] **Step 3: Implement** the three files. The write follows `replaceInFile` in `tool-str-replace-editor`: resolve path, `fs/edit-intent` waterfall, stat, `readText`, plan, `writeText(target, next, { kind: 'replaceIfVersion', version: intent?.version ?? info.version }, exec.signal, sandboxPolicy)`, map `FS_STALE_VERSION` to `HashlineError('[E_FILE_CHANGED] Concurrent external modification detected before write.', 'HASHLINE_FILE_CHANGED')`, map sandbox denials the way the editor's `MutationPolicy.mapError` does, emit `fs/observed`. No-op counter: keyed by session id plus resolved absolute path, reset on a changing edit, throws when the count reaches `maxNoopEdits`. Record a snapshot only for a changing edit.

- [ ] **Step 4: Run to verify pass** — Expected: PASS, 13 tests.

- [ ] **Step 5: Commit** — `git commit -m "feat(tool-fs-hashline): pc_edit_hashline with diagnostics, no-op guard, snapshots"`

### Task 8: Docs, gates and build

**Files:**
- Modify: `packages/fs/tool-fs-hashline/README.md` and whatever bilingual/i18n siblings, locale files and generated catalogs the gates name (expected: `README.zh.md`, `README.i18n.yaml`, `locale/*.json`, `docs/tool-catalog.i18n.yaml`, `docs/dependency-catalog.json`, `packages/fs/README.md` package table)

**Interfaces:**
- Produces: a package that passes every repository gate, so later plans can depend on it.

- [ ] **Step 1: Coverage for the package**

Run: `pnpm exec vitest run --coverage --coverage.include='packages/fs/tool-fs-hashline/src/**' packages/fs/tool-fs-hashline`
Expected: 100% per file (the repository's `test:coverage` rule). Add tests for any uncovered branch; do not lower thresholds.

- [ ] **Step 2: Repository gates**

Run, in order: `pnpm run typecheck`, `pnpm run lint`, `pnpm run hygiene`, `pnpm run doc-sync`, `pnpm run duplication`.
Expected: each exits 0. Fix what each names (generated catalogs come from the generator the gate's message names, for example `scripts/gen-tool-catalog.ts`; never hand-edit generated files).

- [ ] **Step 3: Full build**

Run: `pnpm run build`
Expected: exit 0.

- [ ] **Step 4: Commit**

```bash
git add -A packages/fs/tool-fs-hashline packages/fs/README.md docs scripts tsconfig.base.json tsconfig.host.json
git commit -m "docs(tool-fs-hashline): package docs and generated catalogs"
```
