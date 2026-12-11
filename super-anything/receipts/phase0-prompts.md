# Receipt — phase0-prompts (Slice 2 live prompt capture, 2026-12-11)

Result: OK

## Changes (only files in assigned scope)
- Appended 'Slice 2 — live prompt capture' section to `/home/celos/super-anything/PHASE0-MEASUREMENTS.md` (lines 49–124; file 47 → 124 lines). Slice 1 text untouched.
- Created this receipt `/home/celos/super-anything/receipts/phase0-prompts.md`.
- No other file written. No code change, no restart, no rebind, no credential access, no git operation, no LLM lane call, no network egress (loopback TCP probes only).

## Method
- Token approximation chars/4 (blueprint §3 convention); measured token usage read from live session logs.
- Live capture: `zstd -dc ~/.dsh/sessions/<workspace>/<session>/session.v4.jsonl.zstd` (read-only pipe to stdout). Records used: session, model/selection, system/message, user/message (source kinds), request/header (tools), assistant/message (usage).
- All decisive file reads kept under the 4,000-char STE threshold; compressed summaries not trusted for facts.

## Key evidence (exact)
- Lanes: `~/.dsh/profiles/web/cordis.patch.yml` qwen 12–107 (QWEN_API_KEY, Token Plan baseURL), opencode 108–233 (OPENCODE_API_KEY, http://127.0.0.1:3460/v1, 11 models), meta 234–246 (MODEL_API_KEY, https://api.meta.ai/v1). Default qwen/qwen4-max 247–251; default preset ptc 272–274. No separate deepseek provider. local/helper-0.8b only in bak-helperfix-20261210 (http://127.0.0.1:8090/v1), absent live.
- maxBytes 65536: standard:35, ptc:35, cordis:37, minimal:37; ste has no agent-instructions row. tool-bash disabled:true in all four full presets (standard:40, ptc:40, cordis:42, minimal:42); bash served by persistent-bash.
- Live ptc captures: subagent 9dc6b3ae system 73,376 chars (24 parts; SDK block 63,983), 1 tool run_code schema 4,753 chars, catalog 2,077, overhead 82,874 chars ≈ 20,719 tok. Lead session-ed754cb4 system 79,530, overhead 87,507 ≈ 21,877 tok. meta 0d91171c system 72,565. local-0.8b session-35ee5e88 overhead 115,585 ≈ 28,896 tok (heaviest; catalog 9,988 / 26 skills; instructions 20,001). cordis 6d1b5d1f system 9,371, 48 tools 40,687 chars, instructions 26,830. standard Dec 9 session-1578689a system 6,416, 36 tools 35,019 (old 109-char persona epoch).
- Skills: tool-skill/src/index.ts:260–289 (one user-message catalog), 341–343 (entry format), 29+413–416 (500-char cap), 234–256 (digest replace-on-change); skill-filesystem/src/index.ts:252–272 (roots). Reconstructed catalog from disk = 2,077 chars, exact match to live log message. dsh-doc SKILL.md 4,680 B; loaded content 4,156 chars measured; skill dir 123,365 B / 44 files.
- Cache: no explicit cache config in profile; llm-pi-ai config.ts:324–327 / catalog.ts:266–267 options unset. Measured hit ratios: ptc/qwen4-max 97.98% (68 steps) and 96.42% (133 steps); ptc/deepseek-v4.1-flash 94.75% (95); cordis/qwen4-max 93.01% (24); ptc/meta 64.05% (24). opencode: no cache fields (gross 18,497/18,520 tok Dec 10); local-0.8b: no usage. First request of fresh session hit 19,712 cached tok → cross-session prefix cache.
- Probes Dec 11 ~09:00: :8765 REFUSED, :7777 REFUSED, :3460 CONNECT OK; ss -ltn shows nothing on 8765/8090/7777; no alterego/parrot process or systemd unit (hyperpipe-dsh-web, hyperpipe-opencode, hyperpipe-opencode-shim enabled). N10 still OPEN.
- parrot/catalog-compact.json: v2, count 5,333, tools length 5,333, 115,643 B, mtime Dec 7 21:33. CODEMODE_SURFACE 952 chars ≈ 238 tok (gateway.mjs:50–66, served :239); 0 references in harness packages/ → not prompt-injected. mcp-codemode-gateway-server/ = manifest only (3,583 B, phase analyze).
- RedTeam: no local tree (repos/ = alterego, autonomy-anything, binary-anything, superagent); seat→model UNKNOWN per blueprint §8.5. 9B A/B: no 9B model in profile/baks; config absent; blueprint §8.8 open.
- Anomaly: session-fdb5d3bf header ptc but 53 typed tools / 46,591 schema chars / no SDK block; model switch opencode→qwen at seq 40. Cause UNKNOWN.

## Verification
- Append verified by re-read: PHASE0-MEASUREMENTS.md totalLines 124; Slice 2 header at line 51; slice 1 gate line 47 unchanged; section ends line 124.
- Catalog reconstruction cross-checked against live log (2,077 = 2,077). Persona char counts cross-checked preset file ↔ live system part (1,334 = 1,334; cordis 1,469 = 1,469).
- No tests/builds run (read-only task; nothing to compile).

## Residuals / not checked
- RedTeam live capture; super-anything volume (rotation blocked); Parrot remote gateway live state; opencode/local cache rates (unreported); minimal/ste/current-standard live captures (no sessions); nested ui/AGENTS.md injection trigger (inferred, unverified); billed cost.
- Gate stands: Carlos sign-off on numbers table before any strip.

Cause: NONE
Not checked: see Residuals.