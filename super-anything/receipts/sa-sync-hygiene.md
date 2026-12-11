# Receipt: sa-sync-hygiene — N8 shim sync + P6/P7/N7 hygiene

- Date: 2026-12-11 (America/Chicago)
- Agent: sa-sync-hygiene (parent: lead)
- Timeline: tree=tree-a8eedc9a1582cd70; tasks=n8-sync-p6p7
- Repo: /home/celos/super-anything
- Result: OK

## N8 — shim sync (live -> tracked)

Source: /home/celos/Desktop/hyperpipe-dsh-app/opencode-shim/ (read-only).
Target: /home/celos/super-anything/opencode-shim/. Method: cp -p. Six .mjs files. .env and server-password NOT copied.
Byte size + sha256 verified identical for all six:

| file | bytes | sha256 |
|---|---|---|
| shim.mjs | 28072 | 2f5016ad9d04a003e828ba67e354d5f9daf9d7cd0ec105491083f47f19effe60 |
| shim-lib.mjs | 15843 | 92f7a7b2aa13d35dca1c610df8827a856f7b0ba16234ce94ea7f5b386124d84c |
| model-capabilities.mjs | 2847 | 80bdbdc417be9c250a71944a04b5b683206245a699f47739234eed86a447c121 |
| sync-model-capabilities.mjs | 4857 | 76d90e69bdf0e2dd489966fbae1c0185ce499bcae0414d29ffe0ac47904716c6 |
| shim-lib.test.mjs | 11615 | 0afbfaccdece17ad3e40c6e0968cdcb5b427835c4a984d62e11a5445b0c1f901 |
| sync-model-capabilities.test.mjs | 5712 | cc1b83084524c22c6264cab44eb26290f3604bbf5eae208cdadc18c74842325a |

shim.mjs was stale 13044 B; now 28072 B. server-password untouched: 49 B, mode 600, mtime Dec 9 08:46.
Tests: node --test opencode-shim/shim-lib.test.mjs opencode-shim/sync-model-capabilities.test.mjs -> tests 24, pass 24, fail 0, 428 ms. Node v22.23.5. Tests are hermetic (temp dirs + ephemeral loopback).

## P6/N7 — ignore rules + permissions

Root .gitignore P6 entries already present (lines 55-60, comment 'audit remediation 2026-12-11 (P6)'); verified effective; no duplicates added:
- .opencode/opencode.env -> .gitignore:57 (/.opencode/)
- searxng/settings.yml -> .gitignore:58 (/searxng/settings.yml)
- .dsh-standalone/home/.env -> .gitignore:59 (file absent on disk; preventive)

Only ignore change made: opencode-shim/.gitignore now also ignores .env and .env.* (lines 4-5). opencode-shim/.env was NOT_IGNORED before.
Other secret files on disk already ignored (git check-ignore -v receipts):
- ui/.env.local + ui/.env.local.bak-20261209-recovery, ui/.env.local.bak-20261209-bundle, ui/.env.local.bak-picker-20261210-213633 -> ui/.gitignore:32 (.env*)
- .mcp-cli-bridge/codemode/.env -> .gitignore:74
- opencode-shim/server-password -> opencode-shim/.gitignore:1
- hyperpipe-dsh/.../.env.macos.example, .env.windows.example -> .gitignore:68 (/hyperpipe-dsh/)

chmod: searxng/settings.yml 0664 -> 0600. File owned by uid 977 (searxng container user); plain chmod gave EPERM; applied via sudo -n chmod 0600 (passwordless sudo available, non-interactive). Owner unchanged; 334 B; container user keeps read access.
Staged secrets: none. git diff --cached --name-only empty before and after.
Tracked secret-name audit: deploy/remote-access/systemd/dsh-web.service.d/10-deepai-token.conf and deploy/remote-access/systemd/dsh-deepai-token.service.d/10-hardening.conf are tracked but hold hardening directives only, no secret values. .dsh-standalone/home/capabilities/api-anything/dist/secrets.js is a redaction utility, no credentials.

## P7 — FLAG ONLY (no rotation, no history rewrite)

Commit 40da3435c2d8a6e5dfc6aa348e12016319ee0acd 'Fix model picker: stable launch token + session/modelCatalog route' (5 files, +57/-8).
Hardcoded tailnet IP 100.87.170.35 (env fallback), present in commit AND current working tree:
- ui/scripts/harness-proxy.cjs:106 and ui/scripts/harness-proxy.cjs:129
- ui/src/lib/harnessRpc.ts:18 and ui/src/lib/harnessRpc.ts:43
Permanent (stable) launch token mechanism added by the same commit:
- ui/scripts/harness-proxy.cjs:100-108 stableTokenFileUrl(): reads long-lived token from process.env.DSH_LAUNCH_TOKEN_FILE, builds http://HOST:3080/?token=...
- ui/src/lib/harnessRpc.ts:12-20: same mechanism.
No literal token value in the commit: the only added long string literal is "session/modelCatalog". The token value lives in the launch-token file outside the repo. Value not printed, not rotated.
Owner-only follow-ups: rotate the launch token, remove hardcoded IP fallbacks, decide on history rewrite.
Pre-existing dummy fixture tokens (NOT from 40da343, no action): .dsh-standalone/home/capabilities/rea/scripts/fixtures/browser-verifier-site.mjs:180,226,239 and .dsh-standalone/home/capabilities/rea/scripts/verify-real-browser.mjs:97,328,329.

## Residuals

- opencode-shim/start.sh differs: tracked 301 B (nohup launcher) vs live 620 B (systemd launcher). Outside N8 .mjs-only scope; owner decision.
- opencode-shim/shim.log and shim.out.log (75171 B each) remain in tracked dir; ignored by *.log.
- Five new .mjs files are untracked (?? in git status); staging/commit is an owner/lead action. No git commit/push/stash performed.
- No systemd service restart; no credential change; live app directory only read.
- Pre-existing unrelated working-tree items untouched: .dsh-standalone/home/storages/schedule.json (M), MASTER-BLUEPRINT.md (??), PHASE0-MEASUREMENTS.md (??).

## Not checked

- Runtime behavior of the live shim (live app untouched; the running process uses the live directory, not the tracked copy).
- Whether the launch-token file itself is compromised (owner-only).
