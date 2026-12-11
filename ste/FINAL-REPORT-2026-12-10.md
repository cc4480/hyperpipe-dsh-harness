Result: BLOCKED-AT-HARD-STOP-B (pre-restart build complete; web restart pending Carlos)
Facts:
- Step 1: helper-prompt-v3.1.md in app folder (798 words, sha256 01d5c576). System prompt (examples stripped) = 954 tokens via :8090/tokenize. Six-job live receipts: QUERY/PICK/SUMMARIZE/COMPRESS/REWRITE violate templates on stock helper (loops, fences, prose); DRAFT close. Grammar-forced SUMMARIZE exact. Helper client: ste/helper-client.mjs.
- Step 2: compressor v2 (plugins/ste-compressor/index.mjs): 120s timeout, number-word conversion (205/123/1000 verified), chunk+merge over 2 slots, spill originals to vault/logs/ste-originals/, strict template + invented-number rejection, fail-open. Test ALL PASS (9125 -> 409 chars, 4.3s warm). True async after-turn rewrite needs ONE new core event: surface-replace for tool/result nodes (see README seam analysis). No core hacks made.
- Step 3: local provider (http://127.0.0.1:8090/v1, helper-0.8b, ctx 16384) added to web profile; STE preset compaction summarizationProvider=local/summarizationModel=helper-0.8b verified in dump-config. Vault session notes on compaction/summary tested live (note + accounting row written). COMPRESS output quality on stock helper is nonconforming (Step 1 receipts) - route wired, quality pending trained helper.
- Step 4: STE preset carries S6 report template + NON-STE reject (max 2 returns). Briefs via DRAFT template in helper-client.
- Step 5: ste/accounting-report.mjs live: 1 tool-result event, 9125->409 chars (ratio 0.045), promptTok 2970. Flat-cost verdict requires post-restart acceptance.
- Step 6: pre-restart suite ALL PASS (compressor tests incl. vault-note handler registration, dump exit 0). NOT live until hyperpipe-dsh-web restart.
Cause: HARD STOP B - acceptance tests S9 need the web restart. HARD STOP A also triggered: Meta Model API ToS 10.1(ix) forbids training/distilling from Outputs or systematic collection for training datasets without prior written authorization. Training-data generation (Step 0b) BLOCKED until written authorization or a non-Meta teacher.
Not checked: S9 live acceptance (needs restart); COMPRESS quality (needs trained helper); PTC/CodeMode sub-call compression (separate seam, untouched); flat per-turn cost at turn 500 (needs long session post-restart).

## Post-restart addendum (2026-12-10 14:23 CST restart by Carlos order)
Result: PARTIAL - infra live, stock-helper quality ceiling confirmed
Facts:
- hyperpipe-dsh-web restarted 14:23:36 (pid 43329). DSH :3080 up (401 bare = auth gate). Studio UI :3456 relaunched 200, config helper-0.8b langgraph.
- A6 helper-kill PASS: stop helper-08b -> compressText NULL fail-open; start -> health ok.
- A2 22,445-char dump: chunking correct (2 chunks at 2.2 chars/tok budget); per-chunk helper latency ~25s at ~2,200 prompt tokens; stock output fenced/fragment -> strict guard fail-open. Compression quality BLOCKED on trained helper (Step 0b parked per Carlos).
- Accounting live: tool-result events with receipts in vault/logs/ste-accounting.jsonl.
Cause: stock 0.8B template discipline (Step 1 receipts), not wiring.
Not checked: A1 STE-preset rewrite, A3 50-turn flat cost, A4 handoff, A5 vault Q&A, A7 Spanish - all need interactive browser sessions.

## Correction (Carlos, 2026-12-10 15:11): A7 ownership
Result: CORRECTED - helper must never emit user-facing Spanish
Facts:
- Earlier addendum listed A7 (Spanish) as a browser test implying helper-side conversion. Wrong.
- Correct ownership per blueprint S2: every agent follows STE internally. Helper normalizes non-English briefs to STE English only. The large model renders the final answer in the user language.
- Helper Spanish output would violate translator-only role (S11) and leak non-STE into channels.
Cause: my framing error. Fixed here and in helper-client usage: REWRITE job output is internal STE English, never shown to user.
Not checked: A7 large-model Spanish final answer (browser session, Carlos).

## Correction 2 (Carlos, 2026-12-10): language ownership, final
Result: LOCKED - language is the large model responsibility only
Facts:
- Worker (helper + subagents) has two jobs only: read, convert to STE.
- Worker never renders user language. Worker never does task work.
- Large model: all judgment, all task work, final answer in user language.
Cause: earlier phrasing implied helper-side language handling. Removed everywhere.
Not checked: browser A7 (large-model Spanish final answer).
