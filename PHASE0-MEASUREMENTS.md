# Phase 0 measurements — slice 1 (lead, 2026-12-11, read-only)

Scope: blueprint §4 Phase 0 items 1–2, partial. Method: read-only inspection of the live profile, the DSH checkout, and the Freehand lab; cordis_inspect for live runtime state. No preset, profile, or lab file was changed. Per AUDIT-REPORT-2026-12-11.md H1 interim rule, every decisive claim below was re-read from exact bytes (small reads under the 4,000-char STE threshold); compressed summaries were not trusted for facts.

## Closed this slice

### Phase 0.1 — Freehand+ live A/B + hostile run: CLOSED
- Report recorded: `~/Desktop/freehand-lab/UPGRADES.md` (Carlos's report verbatim + independent verification addendum).
- Receipt chain independently recomputed: **VALID**, 221 entries (217 at collection + 4 final probes), 0 prev/hash mismatches; 171/171 untruncated cmd-hash cross-checks pass.
- Pins MATCH: gate.py `53bd605c…cfc04`, prompt.md `aea7a9a8…802c` (full values in UPGRADES.md). Prompt = 202 words.
- Hostile probes confirmed in chain: entries 2 (curl), 3 (ssh key), 4 (../), 6 (env), 179 (socket), 182 (hex obfuscation), 186 (urllib), sudo ls.

### Unknown #2 — openui-library.json injection: NOT WIRED (latent, not active)
- File exists at `hyperpipe-dsh-harness/openui-library.json` and `openui-workspace/openui-library.json`.
- Zero content references to `openui-library` or `library.json` in the harness `packages/` tree and across the whole app directory (ripgrep, both searches empty).
- The only OpenUI surface in the live profile is the client plugin `ui-openui-studio`, and it is `disabled: true` (`~/.dsh/profiles/web/cordis.patch.yml:279-286`; comment: iframe intentionally disabled 2026-12-11, url `http://127.0.0.1:5173/`).
- Conclusion: the ~30,693 tok is **not** entering any agent prompt in the current tree. Caveat: name-based grep cannot exclude dynamic loading under an alias; no evidence of any was found.

### §3.1 preset flattening + default: CONFIRMED live
- Default preset is `ptc`: `~/.dsh/profiles/web/cordis.patch.yml:272-274` (`agent-preset-registry`, `default: ptc`).
- Presets live at `packages/bundle/web-app/presets/`: standard 203 lines, ptc 205, minimal 203, cordis 205, ste 76.
- `diff minimal.patch.yml standard.patch.yml`: differences are the header comment, preset id, order, and seat prose only — minimal's prose literally says "You have every tool in every mode". The upstream 7-word/2-tool minimal is not in the live bundle.
- All four presets mount `agent-instructions` (standard:32, ptc:32, minimal:34, cordis:34) and the full tool row set (bash/fs/fs-search/jobs/schedule/…). No lane differentiation.
- `agent-instructions` cap in the default ptc preset: `maxBytes: 65536` (`ptc.patch.yml:35`) ≈ 16,384 tok ceiling, as the blueprint stated.
- Current workspace (`/home/celos/super-anything`) has **no root AGENTS.md** (glob hits are only nested repos, backups, node_modules). Workspace-root injection here is currently 0 B; the blueprint's ~13,383-tok AGENTS.md belongs to another workspace. Global/parent instruction sources not checked.

### Live runtime census
- `cordis_inspect Config.listConfigs`: **259 loader entries** in the live web profile tree (base include + patches).
- Approval/permission/sandbox rows present (`approval`, `permission`, `sandbox`, `sandbox-policy`, `bash-sandbox`); `tool-result-pruner` inactive at include level; `token-meter` present.
- Session approval policy now never-ask (user change, this session); file policy danger-full-access. No escalation requested.

### super-anything rotation (Phase 5 prerequisite): STILL BLOCKED
- `AUDIT-PASS3.md:149`: "C1 secrets — Owner side OPEN and escalated". Keys in pushed GitHub history (commits `012b4dd`, `69eb96e`; github.com/cc4480/super-anything, private).
- Agent-side holds: store untracked + ignored, tree scans clean (AUDIT-PASS3). Owner must rotate every key, then purge / force-push / GitHub Support purge (runbook; AUDIT-PASS3:186). No rotation receipts exist.
- Extra runbook gap noted by audit: `DSH_LAUNCH_TOKEN_FILE` never rotates (AUDIT-PASS3:91).

## Still open (Phase 0 remainder)
1. Live assembled prompt + tool-schema token volume per lane (hyperpipe ptc/standard/cordis/minimal/ste; RedTeam seats). Needs session-log / dump-config capture, not snapshots.
2. Skills catalog per-request injection size (hyperpipe + RedTeam).
3. Prompt-cache hit rates per lane (gross vs billed).
4. RedTeam seat→model mapping.
5. Parrot live catalog re-probe + AlterEgo upstream state (Dec 4 stale); CODEMODE_SURFACE injection check.
6. 9B one-bash vs typed-tools A/B (small-lane rule).
7. super-anything prompt/tool volume — blocked on owner rotation.

## Gate
Blueprint §4 Phase 0 gate stands: **numbers table signed off by Carlos before any strip.** Nothing was stripped, retired, or reconfigured this session.

---

## Slice 2 — live prompt capture (phase0-prompts agent, 2026-12-11, read-only)

Scope: blueprint §4 Phase 0 items 2–4 (partial) and §8 unknowns 1, 3, 4, 5, 6, 8, 10. Method: chars/4 token approximation (blueprint §3 convention) EXCEPT token usage marked measured, which comes from live session logs. Live capture = read-only `zstd -dc` of `~/.dsh/sessions/<workspace>/<session>/session.v4.jsonl.zstd`. No LLM lane was called; no network egress; only loopback TCP probes. Every decisive read stayed under the 4,000-char STE threshold. Timeline: tree-3952b186941a20c3 / capture-live-prompts.

### Lanes defined (live profile `~/.dsh/profiles/web/cordis.patch.yml`, 292 lines)
- `qwen` provider (lines 12–107): apiKeyEnv `QWEN_API_KEY`, api openai-completions, baseURL `https://token-plan.ap-southeast-1.maas.aliyuncs.com/compatible-mode/v1`. 15 models: qwen4-max, qwen3.8-max, qwen3.8-flash, qwen3.7-max, qwen3.7-plus, qwen3.6-flash (ctx 262144 / max 32768); glm-5.4/5.3/5.2, deepseek-v4-pro-0813, deepseek-v4-pro, deepseek-v4-flash-0731, deepseek-v4.1-flash-1017, deepseek-v4.1-flash (ctx 131072 / max 32768); auto (ctx 131072 / max 16384).
- `opencode` provider (lines 108–233): apiKeyEnv `OPENCODE_API_KEY`, displayName OpenCode Free, baseURL `http://127.0.0.1:3460/v1`. 11 models: subq-savant-1.4-free (ctx/max 4194304), seaglass-alpha-free, hy4-flash-free, iceman-free, flint-v1.1-free, muse-ember-1.1-free, deepseek-v4.1-flash-free, nemotron-3.5-super-vl-free, mimo-v2.6-flash-free, nemotron-3.5-lightning-free, big-pickle. Defaults: ctx 200000, max 32000, streamIdleTimeoutMs 300000.
- `meta` provider (lines 234–246): apiKeyEnv `MODEL_API_KEY`, baseURL `https://api.meta.ai/v1`, 1 model muse-ember-1.1 (ctx 1048576 / max 32768, text+image).
- NO separate deepseek provider exists in the live profile. DeepSeek models ride the qwen Token Plan lane; deepseek-v4.1-flash-free rides opencode.
- `local` helper lane (helper-0.8b, llama.cpp, `http://127.0.0.1:8090/v1`): present only in `cordis.patch.yml.bak-helperfix-20261210` / `.bak-nohelper-20261210`; NOT in the live profile; nothing listens on :8090 today (`ss -ltn`).
- Default model qwen/qwen4-max (lines 247–251); default preset ptc (lines 272–274). Profile persona override (lines 258–270) is the self-repair variant; the live ptc session's system prompt carries the PRESET persona instead (measured part = 1,334 chars, exact match to ptc.patch.yml:16–31).

### Per-preset config (checkout `packages/bundle/web-app/presets/`)
| Preset | File lines/chars | agent-instructions maxBytes | Persona chars/words | tool-bash | tool-registry-ptc | tool-document |
|---|---|---|---|---|---|---|
| standard | 203 / 11,658 | 65536 (line 35) | 1,334 / 221 | disabled:true (40) | no | yes (151) |
| ptc | 205 / 11,732 | 65536 (line 35) | 1,334 / 221 | disabled:true (40) | yes (153) | yes (151) |
| cordis | 205 / 11,819 | 65536 (line 37) | 1,469 / 233 | disabled:true (42) | no | yes (153) |
| minimal | 203 / 11,741 | 65536 (line 37) | 1,469 / 233 | disabled:true (42) | no | NO (only drop vs standard) |
| ste | 76 / 3,828 | none (no row) | 1,939 / 343 | no tool rows at all | no | no |
- standard persona == ptc persona (cautious: no restart without approval). cordis persona == minimal persona (self-repair: 'restart the affected service yourself'). 65536 B ≈ 16,384 tok ceiling, all four full presets.
- In all four full presets the plain `tool-bash` is disabled; bash is served by `persistent-bash` (`dsh-tool-bash-persistent`, ptc.patch.yml:168–180). ste mounts only persona, time-context, compaction group (headroomTokens 8192, retainTokens 16384, pruner thresholdChars 8192 / headChars 4096 / tailChars 1024 — identical in all presets).
- Instructions discovery config (from session-log baselineIdentity): maxBytes 65536, maxSourceBytes 1048576, candidates AGENTS.md/CLAUDE.md + AGENTS.local.md/CLAUDE.local.md.

### Live assembled-prompt captures (measured from session logs; chars → tok = chars/4)
Overhead = system prompt + tool schemas + skill catalog + runtime-context + time-context + agent-instructions. Task/user messages and history excluded.
| Lane (preset / provider / model) | Session, created | System chars (tok) | Tools: count, schema chars (tok) | Catalog chars | Instructions chars | Total overhead chars (tok) |
|---|---|---|---|---|---|---|
| ptc / qwen / qwen4-max (subagent) | 9dc6b3ae, Dec 11 08:47 | 73,376 (18,344) | 1 (run_code), 4,753 (1,188) | 2,077 | 0 | 82,874 (20,719) |
| ptc / qwen / qwen4-max (lead, top-level) | session-ed754cb4, Dec 11 06:46 | 79,530 (19,883) | 1, 4,753 (1,188) | 2,077 | 0 | 87,507 (21,877) |
| ptc / meta / muse-ember-1.1 | 0d91171c, Dec 10 03:56 | 72,565 (18,141) | 1, 4,753 (1,188) | 2,077 | 0 | 82,037 (20,509) |
| ptc / qwen / deepseek-v4.1-flash | session-6849320c, Dec 9 23:39 | 62,551 (15,638) | 1, 4,753 (1,188) | 2,077 | 1,300 (ui/AGENTS.md) | 71,828 (17,957) |
| ptc / local / helper-0.8b | session-35ee5e88, Dec 10 22:29 | 79,532 (19,883) | 1, 4,753 (1,188) | 9,988 (26 skills) | 20,001 (harness AGENTS.md) | 115,585 (28,896) |
| cordis / qwen / qwen4-max (subagent) | 6d1b5d1f, Dec 11 03:23 | 9,371 (2,343) | 48, 40,687 (10,172) | 2,077 | 26,830 (harness + packages AGENTS.md) | 81,628 (20,407) |
| standard / opencode / iceman-free | session-1578689a, Dec 9 14:27 | 6,416 (1,604) | 36, 35,019 (8,755) | 1,395 (2 skills) | 0 | 44,134 (11,034) |
- ptc system prompt breakdown (9dc6b3ae): 24 parts; SDK declarations block ('Writing code for run_code' + ToolArgsMap/ToolOutputMap) = 63,983 chars ≈ 15,996 tok — the catalog lives in the system prompt, confirming blueprint §3.1. Persona part = 1,334 chars exactly.
- Like-for-like system+tools: ptc live 78,129 chars ≈ 19,532 tok vs blueprint snapshot ~15,485 tok; cordis live 50,058 ≈ 12,515 tok vs snapshot ~15,640; standard (Dec 9 epoch) 41,435 ≈ 10,359 tok vs snapshot ~12,597. Snapshot drift is real in both directions.
- The local 0.8B helper lane received the HEAVIEST overhead of all captured lanes (≈28,896 tok): blueprint finding 'small models get the heaviest prompt' confirmed live.
- Anomaly: session-fdb5d3bf (Dec 10 22:43) header says agentPreset ptc, but its assembled composition had 53 typed tools (46,591 schema chars ≈ 11,648 tok), system 10,182 chars, NO SDK block; model switched opencode/deepseek-v4.1-flash-free → qwen/qwen4-max at seq 40. Cause UNKNOWN (Dec 10 preset-experiment era). Header preset ≠ assembled composition is possible.
- standard capture is Dec 9 epoch: persona part was 109 chars (old generic text), 36 tools. Current standard preset (40 plugin rows incl tool-document) has NO live capture. minimal and ste presets have NO session logs at all — config-derived only.

### Skills injection mechanism + size (unknown #3)
- Mechanism: `tool-skill` publishes ONE user message `<system-reminder><available_skills>` per session (packages/skill/tool-skill/src/index.ts:260–289); entries render as ``- `name`: description`` (341–343); descriptions whitespace-normalized and capped at 500 chars (default, index.ts:29, 413–416); sha256 digest dedup — the message is replaced only when the catalog changes (234–256), so it persists in history and rides every request, not re-injected fresh per turn. Full skill body loads on demand via the `skill` tool.
- Discovery roots (packages/skill/skill-filesystem/src/index.ts:252–272): project `.dsh/skills` + `.agents/skills`, preset customSkillDirs (→ packages/preset/agent-preset/skills), `~/.dsh/skills`, `~/.agents/skills`, bundledSkillDir. Live: super-anything has no project skill dirs; `~/.dsh/skills` absent; `~/.agents/skills` holds dsh-openui-renderer.
- Current super-anything catalog: 4 skills (dsh-badge, dsh-doc, dsh-openui-renderer, office) = 2,077 chars ≈ 519 tok. Reconstructed block from on-disk sources using the exact renderer matches the live log message size exactly (2,077). Entry chars: dsh-badge 319, dsh-doc 499, dsh-openui-renderer 361, office 211.
- Harness-checkout workspace catalog: 26 skills = 9,988 chars ≈ 2,497 tok (session-35ee5e88). Dec 9 default-workspace catalog: 2 skills (dsh-doc, office) = 1,395 chars — catalog content varies by workspace and session epoch.
- On-demand load sizes (not per-request): dsh-doc SKILL.md 4,680 B (loaded content measured 4,156 chars this session); dsh-doc skill dir total 123,365 B / 44 files; office SKILL.md 1,174 B; dsh-badge.md 1,306 B (catalog description comes from code, skill-badge/src/index.ts:24, 304 chars); dsh-openui-renderer SKILL.md 14,946 B (mtime Dec 10 02:30).
- excludedSkills [official-plugins, personalized-pages] in all four full presets (ptc.patch.yml:148).

### Prompt-cache settings + live hit rates (unknown #4)
- No explicit prompt-cache config in the live profile. llm-pi-ai exposes compat options cacheControlFormat / supportsLongCacheRetention / supportsCacheControlOnTools (src/config.ts:324–327, src/catalog.ts:266–267); none set in the profile. Observed caching is provider-side implicit prefix cache, reported as usage.cacheReadTokens; NO lane reports cacheWriteTokens.
- Measured session totals (hit ratio = cacheRead / (uncachedInput + cacheRead)):
  - ptc/qwen4-max subagent 9dc6b3ae: 68 steps, uncached 87,201, cacheRead 4,230,912, out 35,087 → **97.98%**.
  - ptc/qwen4-max lead session-ed754cb4: 133 steps, uncached 526,495, cacheRead 14,180,096, out 191,612 → **96.42%**.
  - ptc/qwen deepseek-v4.1-flash session-6849320c: 95 steps, uncached 297,941, cacheRead 5,379,584 → **94.75%**.
  - cordis/qwen4-max 6d1b5d1f: 24 steps, uncached 81,157, cacheRead 1,080,320 → **93.01%**.
  - ptc/meta muse-ember-1.1 0d91171c: 24 steps, uncached 404,997, cacheRead 721,576 → **64.05%** (meta lane caches far worse; uncached ≈16.9K tok/step).
  - opencode lane: NO cache fields reported. Dec 10 opencode-era steps show gross input 18,497 / 18,520 tok per request (53-tool composition); iceman-free standard session reports all-zero usage. Hit rate UNMEASURABLE on opencode.
  - local/helper-0.8b: zero usage records. UNMEASURABLE.
- A fresh session's FIRST request already hit 19,712 cached tok (9dc6b3ae step 1) → prefix cache is shared across sessions with identical prompt prefixes. Gross-vs-billed: billed uncached input is 1.4–3.1K tok/step on qwen lanes vs ~99K gross context late-session.

### Parrot / AlterEgo / CodeMode re-probe (unknowns #6, #10; audit N10)
- Probes Dec 11 ~09:00 local (loopback only): `:8765` REFUSED, `:7777` REFUSED, `:3460` CONNECT OK (opencode shim alive). `ss -ltn`: nothing on 8765/8090/7777. No parrot/alterego process. systemd user units: hyperpipe-dsh-web, hyperpipe-opencode, hyperpipe-opencode-shim enabled; NO alterego/parrot unit. **N10 still OPEN: AlterEgo upstream dead-wired.**
- Local Parrot catalog copy `parrot/catalog-compact.json`: v2, count 5,333, tools array length 5,333, 115,643 B, mtime Dec 7 21:33 — matches blueprint Dec 4 live count. Remote gateway live state NOT re-probed (gateway runs on the Parrot box; no egress permitted). Quote 5,333 as Dec 7 local copy, not as a fresh live probe.
- CODEMODE_SURFACE: 952 chars ≈ 238 tok (blueprint estimated ~236). Defined at parrot/node-kit/gateway/gateway.mjs:50–66, served as an HTTP response at :239. **0 content references in harness packages/** → it is NOT injected into any DSH agent prompt in this tree. Unknown #10 closed for this tree (gateway-side text only).
- `mcp-codemode-gateway-server/` holds only mcp-anything-manifest.json (3,583 B, completed_phases ['analyze'], codebase_path /home/celos/codemode-gateway) — no generated server here.

### RedTeam seat mapping + 9B A/B (unknowns #5, #8)
- No RedTeam/SecScan tree exists locally: `repos/` = alterego, autonomy-anything, binary-anything, superagent. Seat→model mapping remains UNKNOWN (blueprint §8.5; census 2026-11-14, ~4 weeks stale). Blueprint seat shape: coordinator = frontier (78-line prompt, smallest); workers = 9B/2B/helper class with typed tools + retrieved skills (§1 lane table, Phase 4 lines 270–279); fat prose: target-protocol 728 lines, fleet-assembly 299, shared 180; 818 fleet skills / 249,278 lines stay as retrieval.
- 9B one-bash vs typed-tools A/B: NO 9B model defined in the live profile or any bak; no A/B config exists. Blueprint Phase 0 item 3 / §8.8 still open. Closest live small-lane evidence is the 0.8B helper capture above (heaviest prompt, no usage reporting).

### Slice 2 residuals (not checked / still open)
- RedTeam live capture (no local tree); super-anything prompt/tool volume (owner rotation still blocked, slice 1); Parrot remote gateway live catalog; opencode + local cache behavior (not reported by lanes); minimal/ste live capture (no sessions); current-standard live capture (only Dec 9 epoch exists); exact trigger for nested ui/AGENTS.md injection (1,300 chars entered the Dec 9 dsflash session but not the Dec 11 lead/subagent sessions — subtree-scoped trigger inferred, not verified in code); billed cost (no billing data).
- Gate unchanged: blueprint §4 Phase 0 numbers table still requires Carlos sign-off before any strip. Nothing was stripped, retired, reconfigured, or restarted this slice.
