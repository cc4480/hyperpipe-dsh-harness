<p align="center"><img src="../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# Use cases

Eight things the app can do today, with the first call for each.

## 1. Reverse an Android app

**Ask:** "reverse this APK"
**Starts with:** `rea-android.inspect_android_package {path}` — manifest, SDK, permissions
**Then:** `inspect_apk_signature` → `decode_android_resources` → `list_adb_devices` for runtime work

## 2. Understand a desktop binary

**Ask:** "what does this binary do"
**Starts with:** `rea.binary_session` → `rea.open_binary {path}` → `rea.binary_overview`
**Then:** targeted `inspect_*` by question; `annotate_native_function` to record findings

## 3. Port a codebase to Rust

**Ask:** "port this to Rust"
**Starts with:** `rust-anything.analyze {repo}` for the ranked plan
**Then:** `bridge` → implement → `record` → `build` → `diff` → `gate` → `enable` → `report`

## 4. Rebuild an app from evidence

**Ask:** "figure out how this works and rebuild it"
**Starts with:** `craft-anything.core_target_open {path}` → `core_brief_write`
**Then:** `list_toolsets`, evidence → hypotheses → findings → `rebuild_check` → report

## 5. Research the web

**Ask:** "find out how X handles Y"
**Starts with:** `webcrawl-anything.web_search {query}`
**Then:** `web_read` the top results, `web_extract` for fields, `web_rerank` against the question

## 6. Learn a site's API

**Ask:** "call this site's API"
**Starts with:** `api-anything.find_sites` → `list_operations`
**Then:** `call_operation`, poll `get_job` / `get_result`

## 7. Extract a document

**Ask:** "extract the text from this PDF"
**Starts with:** `cli-bridge.parse_document {path, format:"content"}`
**Then:** `format:"json"` when you need structure

## 8. Drive the desktop

**Ask:** "what's on my screen" / "click Save"
**Starts with:** `alterego.desktop_state {}`
**Then:** `list_windows` → `focus_window` → `type_text` / `mouse_click` → `desktop_state` to verify

## 9. Run one autonomous goal

**Ask:** "queue this and let it run"
**Starts with:** `autonomy-anything.autonomy_queue {action:"add", text}` 
**Then:** `autonomy_config {mode:"armed"}` on an explicit decision, `autonomy_loop {action:"tick"}`

## 10. Generate or grade an MCP server

**Ask:** "make an MCP server from this spec"
**Starts with:** `cli-bridge.mcp_analyze {source}` 
**Then:** `mcp_generate` / `mcp_quick` → `mcp_validate` → `mcp_eval`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
