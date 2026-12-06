---
description: "The LINE#HASH read, search and edit tools over ctx.fs for users and maintainers composing anchored file editing for agents."
kind: "package-reference"
---

# @deepseek-ai/dsh-tool-fs-hashline

English | [中文](README.zh.md)

## Summary

`dsh-tool-fs-hashline` provides four model-facing tools over `ctx.fs`: `pc_read_file` returns file lines prefixed `LINE#HASH: `, `pc_search_files` runs the packaged ripgrep and returns each match with the same anchor, and `pc_edit_hashline` edits lines addressed by those anchors. A hash is two characters of a 4-byte BLAKE2b digest, byte-compatible with HyperPipe-MCP3 v0.3. An edit whose anchor no longer matches the file is rejected, so the model edits only lines it has seen, and a search result can be edited without a separate read. Each changing edit returns a `revertId`, and `pc_revert_hashline` restores the exact pre-edit bytes newest-first.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

This nonexperimental standalone plugin is intended for custom compositions. It is not offered as an optional bundle in the Plugins page.

### Minimal composition

A filesystem backend, a subprocess runtime for search and syntax checks, then the tools.

```yaml
- name: '@deepseek-ai/dsh-fs-local'
- name: '@deepseek-ai/dsh-subprocess-local'
- name: '@deepseek-ai/dsh-tool-fs-hashline'
```

### Configuration

| Key | Default | Meaning |
|---|---|---|
| `hashLen` | `2` | Anchor hash characters, 1 to 8 |
| `maxOutputChars` | `16000` | Rendered characters `pc_read_file` returns before truncating by whole lines |
| `diagnosticsTimeoutMs` | `2000` | Budget for the syntax check after an edit; a slower check reports nothing |
| `maxNoopEdits` | `3` | Consecutive identical no-op edits to one file that fail with `[E_NOOP_LOOP]` |
| `previewChars` | `1500` | Characters of the anchored preview returned after an edit |
| `snapshotBudgetBytes` | `16777216` | Pre-edit bytes retained for revert in all; the oldest snapshots are evicted past it |
| `maxSnapshots` | `128` | Retained edit snapshots; the oldest are evicted past it |

### The tools

- **`pc_read_file`** `{ path, offset?, limit? }` returns `{ path, totalLines, offset, lines: [{ line, anchor, text }], truncated }`. A truncated read names the offset to continue from.
- **`pc_search_files`** `{ pattern, path?, include? }` takes the native `grep` arguments and returns `{ matches: [{ path, line, anchor, text }], truncated }` with working-directory-relative paths. The anchor hashes the full line, so it equals the read anchor even when `text` is a shortened preview; a line that is not valid UTF-8 has `anchor: null`.
- **`pc_edit_hashline`** `{ path, edits: [{ op?, pos, end_pos?, lines? }] }` applies `replace` (default), `insert_after` or `delete` and returns `{ path, changed, diagnostics, revertId, snapshotId, preview }`. `revertId` (equal to `snapshotId`) is the handle for `pc_revert_hashline`; it is `null` for a no-op or when the snapshot alone exceeds `snapshotBudgetBytes`. All edits are checked against the original content before any applies, and they apply bottom-up so the original line numbers stay valid. Each line keeps its own line ending, so CRLF, LF and mixed files stay as they were; new lines take the ending of the line they replace or follow, and a missing final newline stays missing. A line longer than `maxOutputChars` is still returned by `pc_read_file`, its text cut and marked `(line truncated)` while its anchor hashes the whole line.
- **`pc_revert_hashline`** `{ edit_ids: [...] }` takes `revertId` values in the order the edits were applied and returns `{ restored, unchanged, paths }`. It undoes the edits newest-first, restoring each file's exact pre-edit bytes atomically; an id whose bytes are already in place is reported in `unchanged` and left untouched, so a revert can be retried safely. An unknown id is rejected before anything is written.

Paths may be absolute or relative to the working directory.

### Failures and recovery

Error messages start with a tag the model can act on:

- `[E_STALE_ANCHOR]` — a line changed or the range is out of bounds; re-read and retry. Nothing is written.
- `[E_INVALID_PATCH]` — a malformed anchor, an unknown `op`, overlapping edits, or replacement lines carrying diff markers or `LINE#HASH: ` prefixes. Comment lines such as `# TODO: fix` are accepted.
- `[E_FILE_CHANGED]` — the file changed between the read and the write, detected by the version-guarded write; re-read and retry.
- `[E_NOOP_LOOP]` — `maxNoopEdits` consecutive edits to one file changed nothing; the count resets after a changing edit.

Edits pass through the `fs/edit-intent` waterfall and the mounted sandbox policy, so observation guards and sandbox denials apply as they do for the native editing tools. `.py` content is syntax-checked with `python3 -I` and `.json` in process; diagnostics come back in the same result, and a check that cannot run reports nothing rather than failing the edit. Each changing edit captures its pre-edit bytes in `ctx.hashlineSnapshots` before the guarded write; a failed write discards the capture, so a failed edit never leaves a revertable snapshot. The store keeps at most `snapshotBudgetBytes` bytes and `maxSnapshots` entries, evicting the oldest past either bound. `revert(revertId, signal)` restores the exact pre-edit bytes and refuses with `[E_FILE_CHANGED]` when the file changed after the edit; `rollbackMany(editIds, signal)` reverts a sequence newest-first.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

This section explains the design decisions behind the tools and points at the code that realizes them; the observable behavior is fully covered in [Use this package](#use-this-package).

### Design concept

Edit planning is a pure function over text, so every validation rule is tested without a filesystem. The tools add I/O around it: path resolution against the agent's working directory, a version-guarded `ctx.fs.writeText`, and the native search helpers exported by `dsh-tool-fs-search`. Lines split on `\n`, as ripgrep numbers them, so read and search anchors agree.

### Source map

| File | Role |
|---|---|
| [`src/index.ts`](src/index.ts) | Plugin entry: configuration and registration |
| [`src/hash.ts`](src/hash.ts) | Anchor hashing, line splitting and joining, anchor parsing, `HashlineError` |
| [`src/edit.ts`](src/edit.ts) | Pure edit validation and bottom-up application |
| [`src/paths.ts`](src/paths.ts) | Path resolution and regular-file checks |
| [`src/read.ts`](src/read.ts) | `pc_read_file` |
| [`src/search.ts`](src/search.ts) | `pc_search_files` |
| [`src/edit-tool.ts`](src/edit-tool.ts) | `pc_edit_hashline`: guarded write, no-op guard, pre-edit snapshot, diagnostics |
| [`src/revert-tool.ts`](src/revert-tool.ts) | `pc_revert_hashline` |
| [`src/diagnostics.ts`](src/diagnostics.ts) | Suffix-based syntax checks |
| [`src/snapshots.ts`](src/snapshots.ts) | `ctx.hashlineSnapshots`: byte snapshots, idempotent `revert`, reverse-order `rollbackMany` |

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

Read these pages when the package-level contract is not enough.

- [Filesystem subsystem](../../../docs/subsystems/filesystem.md) — provider contract, policy events, and error taxonomy.
- [dsh-fs](../fs/README.md) — the `ctx.fs` contract these tools consume.
- [tool-fs-search](../tool-fs-search/README.md) — the native search tools whose helpers `pc_search_files` reuses.
- [Generated tool catalog](../../../docs/tool-catalog.md#deepseek-aidsh-tool-fs-hashline) — the exhaustive schemas this package registers.

-----

<a id="model-experience"></a>
## Model Experience

### Tool schema

#### What the model sees

The generated [`pc_read_file`, `pc_search_files` and `pc_edit_hashline` schemas](../../../docs/tool-catalog.md#deepseek-aidsh-tool-fs-hashline). The plugin contributes no standalone system-prompt section.

#### Token effect

Fixed schema cost while the three tools are visible.

#### KV Cache effect

Prefix-stable while the configuration and schemas remain unchanged.

### Tool results

#### What the model sees

Reads return anchored rows, searches return anchored matches grouped by file, and edits return a one-line status, any syntax diagnostics, and an anchored preview of the new content.

#### Token effect

Data-dependent: reads are bounded by `maxOutputChars`, searches by the native match cap, and edit previews by `previewChars`. Anchors add about four characters per line compared with plain line numbers, and editing straight from a search result saves the read turn.

#### KV Cache effect

Append-only tool results follow the reusable request prefix.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

These limits define when the hashline tools are a poor fit or need operational care.

- **Two-character anchors identify a line only together with its number** — a hash collision between the read line and a later different line at the same number would let a stale edit through; the version-guarded write still rejects changes made between the read and the write of one call.
- **Syntax checks cover Python and JSON only** — other languages report no diagnostics.
- **Snapshots live in memory** — they do not survive a process restart or Session replay, and the oldest are evicted once the store passes its budget.
- **Read-before-edit policy** — with `dsh-fs-observation-policy` mounted, an edit straight from `pc_search_files` is refused until the file is read with `pc_read_file`; the refusal says so.
- **Operations target UTF-8 text** — non-UTF-8 lines get no search anchor and cannot be addressed.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
