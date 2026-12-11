# Hyperpipe DSH app

Application root for the Hyperpipe DSH deployment. Every app component is
versioned here; the two nested checkouts keep their own repositories.

## Components (tracked here)

- `ste-converter/` — deterministic ASD-STE100 rules engine (`convert`,
  `summarize`); no model, no HTTP. Accuracy-first v3.
- `plugins/ste-compressor/` — `tools/post-execute` plugin that compresses large
  tool results through `ste-converter`, with fail-closed spill to
  `vault/logs/ste-originals/`. Loaded by absolute path from the harness bundle.
- `opencode-shim/` — OpenAI-compatible shim in front of the OpenCode server
  (`shim.mjs`, `shim-lib.mjs`, model-capability sync). The server password is
  read from `server-password` at runtime and is never committed or logged.
- `ste/` — STE helper client, prompts, and reports.
- `Hyperpipe-DSH.desktop` — desktop launcher.
- `AUDIT-REPORT-2026-12-11.md` — codebase audit and findings.

## Separate repositories (ignored here)

- `hyperpipe-dsh-harness/` — the DeepSeek Harness implementation checkout.
- `openui-standalone/` — the OpenUI Svelte studio (loopback dev server).

## Not tracked

Secrets (`server-password`, `.opencode/opencode.env`, tokens, keys), transient
logs and backups, the agent memory `vault/` (its spills hold raw tool output),
live workspaces, `node_modules/`, and local `*.bak*` copies. See `.gitignore`.

## Services

`hyperpipe-dsh-web` (GUI :3080), `hyperpipe-opencode` (:4096),
`hyperpipe-opencode-shim` (:3460), `hyperpipe-openui` (loopback :5173, harness
lane enabled via `OPENUI_ENABLE_HARNESS=1`). The studio iframe is disabled in
the web profile; remote browsers do not use it.
