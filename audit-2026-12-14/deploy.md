# Deployment, network, services, and secrets audit — 2026-12-14

- Scope: `/home/celos/Desktop/hyperpipe-dsh-app`, plus `/home/celos/super-anything` only where this app depends on it.
- Mode: read-only. No file was changed except this report.
- Method: `systemctl --user show/list-units/list-timers`, `ss -ltnp`, `stat`, `find`, `git`, `grep`, `curl`, `journalctl`.
- Secret values are not printed. Only key names, modes, and file:line are reported.

## Findings table

| ID | Severity | Finding |
|----|----------|---------|
| D1 | Medium | `hyperpipe-opencode` failed and `hyperpipe-opencode-shim` inactive; ports 4096 and 3460 are held by processes from `/home/celos/super-anything`, not by these units |
| D2 | Medium | All four app units (`hyperpipe-dsh-web`, `hyperpipe-opencode`, `hyperpipe-opencode-shim`, `hyperpipe-openui`) are `disabled`; no boot start |
| D3 | Medium | No systemd sandboxing on the five units (`NoNewPrivileges=no`, `ProtectSystem=no`, `ProtectHome=no`, `PrivateTmp=no`); openui has `UMask=0002` |
| D4 | Medium | `dsh-deepai-token.service` fails with status 3; the timer is active and retries every 5 min |
| D5 | Low | Tailnet exposure: DSH web listens on `100.87.170.35:3080` over plain HTTP with URL token gate; 5173, 4096, 3460, 3461-3469 are loopback-only |
| D6 | Low | Two log files in `logs/` are group-readable (`664`); no secrets found in them |
| D7 | Info | OpenUI dev server on `127.0.0.1:5173` has no auth and runs with `OPENUI_ENABLE_HARNESS=1` |
| D8 | Info | `logs/` holds `.opencode/serve.log` at `600`; `.opencode/` dir is `775` but no secret file is group/world-readable |

## D1 — Runtime backend is not managed by the app units

- Severity: Medium.
- Receipts:
  - `systemctl --user is-active hyperpipe-opencode hyperpipe-opencode-shim` -> `failed`, `inactive`.
  - `journalctl --user -u hyperpipe-opencode.service` -> `Error: Failed to start server. Is port 4096 in use?`; `Start request repeated too quickly.`
  - `journalctl --user -u hyperpipe-opencode-shim.service` -> `listen EADDRINUSE: address already in use 127.0.0.1:3460`; `Dependency failed` (Requires=opencode).
  - `ss -ltnp`: `127.0.0.1:4096` pid=1414784 `opencode`; `127.0.0.1:3460` pid=1414785 `node shim.mjs`.
  - `readlink /proc/1414784/cwd` -> `/home/celos/super-anything/.opencode`; `/proc/1414785/cwd` -> `/home/celos/super-anything/opencode-shim`.
  - Unit ExecStart for opencode uses `/home/celos/Desktop/hyperpipe-dsh-app/.opencode/bin/opencode`.
- Problem: The app units fail because another app's processes already own the ports. The DSH web server is active and uses the shim and opencode lanes, so it depends on processes that systemd does not supervise here.
- Impact: A unit restart fails. A reboot or a crash of the unmanaged process breaks the model lanes. The service state does not show the real runtime.

## D2 — Units are not enabled

- Severity: Medium.
- Receipt: `systemctl --user is-enabled hyperpipe-dsh-web hyperpipe-opencode hyperpipe-opencode-shim hyperpipe-openui hyperpipe-log-rotate` -> `disabled`, `disabled`, `disabled`, `disabled`, `static`.
- Problem: The unit files declare `WantedBy=default.target`, but none of the four services is enabled.
- Impact: After a reboot, the app and its backends do not start automatically. They run now only because they were started by hand.
- Note: `hyperpipe-dsh-web.service` has `Wants=hyperpipe-opencode-shim.service`, so enabling it also pulls the shim and, via `Requires=`, opencode.

## D3 — Unit hardening is absent

- Severity: Medium.
- Receipts: `systemctl --user show <unit> --property=NoNewPrivileges,ProtectSystem,ProtectHome,PrivateTmp,ProtectKernelTunables,ProtectControlGroups,RestrictNamespaces,RestrictSUIDSGID,LockPersonality,MemoryDenyWriteExecute`.
  - All five units: `NoNewPrivileges=no`, `ProtectSystem=no`, `ProtectHome=no`, `PrivateTmp=no`, `ProtectKernelTunables=no`, `RestrictNamespaces=no`, `RestrictSUIDSGID=no`, `LockPersonality=no`, `MemoryDenyWriteExecute=no`.
  - `UMask`: `0077` on dsh-web, opencode, opencode-shim, log-rotate. `UMask=0002` on openui.
  - `User=` is empty on all; `systemd --user` runs them as `celos`.
- Problem: The services run with full user privileges and no kernel or filesystem confinement. The OpenUI unit also creates files group-writable by default.
- Impact: A compromised web server or OpenUI dev process can read and write all user files and credentials. OpenUI writes files with mode `002` umask.
- Related: `dsh-deepai-token.service` has a documented hardening drop-in (`10-hardening.conf`, `watchdog.conf`), but it must keep sudo compatibility, so it sets only `UMask=0077` and `RestrictAddressFamilies`.

## D4 — DeepAI token refresh unit fails

- Severity: Medium.
- Receipts:
  - `systemctl --user is-active dsh-deepai-token.timer` -> `active`; `list-timers` -> next run every 5 min (`OnUnitActiveSec=5min`).
  - `systemctl --user show dsh-deepai-token.service` -> `ActiveState=failed`, `SubState=failed`.
  - `journalctl --user -u dsh-deepai-token.service` -> `dsh-deepai-token-refresh: needs root to read the app's memory and passwordless sudo is unavailable; run as root or grant NOPASSWD`; exit `3/NOTIMPLEMENTED`.
- Problem: The timer retries a unit that cannot succeed as a user service. The script needs root to read `/proc/<pid>/mem`.
- Impact: The DeepAI model transport capability is not refreshed. This affects the DeepAI lane only, not the DSH web server.

## D5 — Listening sockets

- Severity: Low (DSH web token-gated; other ports outside this app or loopback).
- Receipts: `ss -ltnp` on 2026-12-14 20:19 CST.
  - `100.87.170.35:3080` — `node apps/cli/lib/bin.js web --host 100.87.170.35 --port 3080`, pid 2348847. `curl` without token -> `401`. Plain HTTP. `DSH_REDACT_URL_TOKEN=1` set.
  - `127.0.0.1:5173` — vite, pid 2348859. `curl` -> `200` with no auth.
  - `127.0.0.1:4096` — opencode, pid 1414784.
  - `127.0.0.1:3460` — shim, pid 1414785.
  - `127.0.0.1:3461` ... `127.0.0.1:3469` — next-server (9 instances).
  - `127.0.0.1:3470`, `127.0.0.1:3471` — node.
  - `127.0.0.1:3456` and `100.87.170.35:3456` — next-server pid 2309456/2309467 (super-anything UI, not this app's unit). `127.0.0.1:3457` — node bridge.
  - Not app scope: `0.0.0.0:3000` and `[::]:3000` docker-proxy; `0.0.0.0:22`; tailscale0 `:443`, `:8443`; `100.87.170.35:7788` python3; `127.0.0.1:19988`; LAN not bound for app ports.
- Problem: DSH web is reachable on the tailnet over plain HTTP with only the URL token as auth. The token is not in the journal: `journal_contains_launch_token=False`; the journal line contains the literal `<redacted>`.
- Impact: The tailnet is trusted, but plain HTTP exposes the token and session on the tailnet path. The 5173/4096/3460 ports are loopback-only, so remote access is blocked (H2 fixed at the network layer).

## D6 — Group-readable log files

- Severity: Low.
- Receipt: `find logs -maxdepth 1 -type f \( -perm -004 -o -perm -040 \) -printf '%m %p\n'` -> `664 logs/post-restart-verify.log`, `664 logs/post-restart-fix-verify.log`, `755 logs/rotate.sh`.
- Problem: The two log files are group-writable/readable (`664`) because `hyperpipe-openui.service` has no `UMask` and the files were created by hand.
- Impact: Group `celos` can write or read these logs. Other local users cannot traverse `logs/` (`700`). No secret pattern matched in either file.
- Fix note: Set `UMask=0077` on `hyperpipe-openui.service` and run `chmod 600` on the two files.

## D7 — OpenUI resisual auth gap (loopback only)

- Severity: Info.
- Receipts: `ss` shows `127.0.0.1:5173`; `curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:5173/` -> `200`; `~/.config/systemd/user/hyperpipe-openui.service.d/override.conf` sets `Environment=OPENUI_ENABLE_HARNESS=1`; `start-openui.sh` defaults `HOST="${OPENUI_HOST:-127.0.0.1}"`.
- Problem: The OpenUI app has no auth and its harness lane can spawn DSH agent sessions, but it is loopback-only.
- Impact: Any local process reaches the agent-spawning lane. No tailnet exposure. The prior recommendation for a token gate remains open.

## D8 — Secret file modes

- Severity: Info (no group/world-readable secret found).
- Receipts (`stat -c '%a %U:%G %s %n'`):
  - `600 opencode-shim/.env` (key: `OPENCODE_API_KEY`)
  - `600 opencode-shim/server-password` (49 bytes)
  - `600 .opencode/opencode.env` (key: `OPENCODE_PASSWORD`)
  - `600 .opencode/serve.log`
  - `600 opencode-shim/shim.log`, `600 opencode-shim/shim.out.log`
  - `600 ~/.dsh/launch-token` (44 bytes), `600 ~/.dsh/.credentials.yaml`
  - `600 ~/.config/opencode/service.json` (only key `password`, len 43)
  - `600 /home/celos/super-anything/ui/.env.local`
  - `600 vault/logs/ste-accounting.jsonl`
- Dirs: `vault` `700`, `vault/logs` `700`, `vault/logs/ste-originals` `700`, `backups` `700`, `logs` `700`. `opencode-shim` and `.opencode` are `775`; source files in them are `664`, but no secret file is in those modes.
- No `server-password` at the app root; it is at `opencode-shim/server-password`.
- Note: `OPENCODE_PASSWORD` in `.opencode/opencode.env` equals `opencode-shim/server-password` (`env_pw_eq_server_pw=True`). Rotate both together.

## Log secret scan

- Receipts:
  - Known values (`opencode-shim/server-password`, `OPENCODE_API_KEY`, `~/.dsh/launch-token`) searched with `grep -rlF` in `logs/` and `opencode-shim/*.log`: no hit.
  - Pattern scan `phc_[A-Za-z0-9]{8,}|sk-[A-Za-z0-9_-]{20,}|OPENCODE_PASSWORD=|OPENCODE_API_KEY=|x-api-key|Bearer [A-Za-z0-9._-]{12,}` in `logs/` and `opencode-shim/*.log`: no hit.
  - `logs/web.log:1` contains `token=<redacted>` as a literal string; it does not contain the token value.
  - `opencode-shim/shim.log` lines with `token` are usage counters (`prompt_tokens`, `completion_tokens`, `total_tokens`), not credentials.
- Residual risk: 4 files in `vault/logs/ste-originals` match generic secret regexes (1 `phc_`-like, 2 `sk-`-like, 1 `PRIVATE KEY` header). These are not confirmed credentials. The originals hold raw tool output and need the retention and access controls below.

## File permissions and vault retention detail

- `vault/` tree: dirs `700`, files `600`, including `vault/logs/ste-accounting.jsonl` (`600`).
- `vault/logs/ste-originals`: 456 files, all `600`, total about 4.59 MB. Oldest: 2026-12-10 14:08. Newest: 2026-12-14 20:20. Counts by day: 35 on 2026-12-10, 410 on 2026-12-11, 3 on 2026-12-12, 5 on 2026-12-14 (the last are from this audit). All are inside the default 30-day retention window.
- Retention: `ste-compressor` prune runs after each spill with default `retentionDays=30` (per FIXES-2026-12-11 and code). No cron or timer prunes originals. Fail-open prune.
- `logs/rotate.sh`: rotates `*.log` over 50 MB by copytruncate; `hyperpipe-log-rotate.timer` active, next daily 00:05. No `*.log.1` files exist now.
- `backups/`: `700`; files `600`, except `backups/retired-units-20261209/*` are `664` (unit files, no secrets). 41 `*.bak*` files exist app-wide, all under ignored paths.

## Git hygiene

- Receipts:
  - `git status --short --branch` -> `## main...origin/main`, ` M plugins/ste-compressor/index.mjs`. Branch is `main`, synced with `origin/main` (`e482ddf`).
  - `git ls-files | wc -l` -> 34 tracked files.
  - `git ls-files` secret pattern check -> only `tools/mask-secret.md`, `tools/mask-secret.mjs`, `tools/mask-secret.test.mjs`, `ste-converter/substitutions.json`. These are tools/data, not secrets.
  - Tracked-file content scan `(password|secret|api[_-]?key|token)[=:][^ ]{8,}` -> no match.
  - `git check-ignore -v` confirms ignore for `opencode-shim/.env`, `opencode-shim/server-password`, `.opencode/opencode.env`, `vault/INDEX.md`, `logs/web.log`, `backups/*.bak*`.
  - Largest tracked file: `opencode-shim/shim.mjs` 28,072 bytes. No binaries, no `node_modules`, no oversized artifacts tracked.
  - Nested repos: `hyperpipe-dsh-harness` dirty (` M .agents/skills/dsh-openui-renderer/SKILL.md`, ` M packages/bundle/web-app/cordis.patch.yml`, untracked `packages/bundle/web-app/cordis.patch.yml.bak-runboard-20261212`); `openui-standalone` clean.
  - `pnpm-lock.yaml` present, 39,009 lines. CI `superagent` reference count: 0.
- Problem: The root repo is nearly clean but has 1 modified source file. The nested harness repo has 3 dirty items including an untracked `.bak` file. 41 `.bak` files remain in ignored `backups/`.
- Impact: Maintainability and rollback confusion. No tracked secret or oversized artifact found.

## M1 telemetry bundle check

- Severity: Fixed (was Medium).
- Receipts:
  - Installed bundle: `hyperpipe-dsh-harness/apps/web/public/openui/openui-bundle.min.js`, size 1,972,903 bytes, mode `664`.
  - Counts: `posthog=0`, `phc_=0`, `beacon=0`, `sentry=0`, `us.i.posthog.com=0`, `app.posthog.com=0`, `i.posthog.com=0`, `sentry.io=0`.
  - Remaining 2 hits for `telemetry` are `@openuidev/lang-core/telemetry/v1` schema strings (no sender code).
  - Hash `sha256=aeac49fec04fd1a1bc5e77324d08105fd162d791d7b1b81374fee4786f723bea` matches all three current copies: `apps/web/public/openui/`, `apps/web/dist/openui/`, `openui-standalone/.../dist-openui-bundle/`, and `/home/celos/super-anything/hyperpipe-dsh/deepseek-harness/apps/web/public/openui/`.
  - Old pre-build cache copy `/home/celos/super-anything/harness-updater/cache/live-line/apps/web/public/openui/openui-bundle.min.js` (1,968,642 bytes) has `posthog=2`.
  - `logs/bundle-rebuild-20261211.log` shows rebuild at 2026-12-11 03:42 and install into harness.
- Problem: None now.
- Impact: The installed web bundle no longer ships PostHog telemetry. The M1 fix is live.

## Prior findings status

| Prior | Status | Evidence |
|-------|--------|----------|
| H2 | Fixed at network layer; residual local auth gap | `ss -ltnp` shows `127.0.0.1:5173` only (pid 2348859 vite); `start-openui.sh` default `OPENUI_HOST=127.0.0.1`; no `0.0.0.0:5173`. But `OPENUI_ENABLE_HARNESS=1` and `curl` 200 with no auth on loopback (D7). |
| M1 | Fixed | `posthog=0`, `phc_=0`, hosts 0 in installed bundle; hash matches rebuilt telemetry-stripped bundle; old cache copy has `posthog=2`. |
| M2 | Partially fixed | Root: 1 dirty file (`plugins/ste-compressor/index.mjs`), no tracked secrets, ignore rules verified. Harness nested repo: 3 dirty items incl. untracked `.bak`; 41 `.bak` files remain in ignored `backups/`; lockfile present (39,009 lines); CI superagent reference 0. |
| L3 | Fixed | `vault/` dirs 700, files 600; `ste-originals` 456 files all 600, oldest 2026-12-10; accounting 600; no world/group-readable vault file. Residual: 4 originals match generic secret regex; retention is fail-open on spill, no timer. |
| L5 | Open | `~/.config/opencode/service.json` still exists (`600`, key `password`, len 43, different from shim password). Consumer identified in prior fix as opencode binary; not rotated or removed. |
| L6 | Open / Info | `/home/celos/Desktop/hyperpipe-dsh-app/artifacts` still absent; `packages/client/ui-artifacts` has `src`, `lib`, tests folder not found; benign as before. |

## Systemd units measured

| Unit | State | Enabled | ExecStart | Environment / files (names only) | User | Hardening |
|------|-------|---------|-----------|----------------------------------|------|-----------|
| `hyperpipe-dsh-web.service` | active running | disabled | `/home/celos/.nvm/versions/node/v22.23.5/bin/node apps/cli/lib/bin.js web --host 100.87.170.35 --port 3080` | Env: `PATH`, `DSH_REDACT_URL_TOKEN=1`; drop-in Env: `DSH_LAUNCH_TOKEN_FILE` (path `~/.dsh/launch-token`); no EnvironmentFile | empty (runs as `celos`) | `UMask=0077`; all other booleans no |
| `hyperpipe-opencode.service` | failed | disabled | `/home/celos/Desktop/hyperpipe-dsh-app/.opencode/bin/opencode serve --port 4096 --hostname 127.0.0.1` | EnvironmentFile `.opencode/opencode.env` (files: `opencode.env`; key `OPENCODE_PASSWORD`) | empty | `UMask=0077`; all other booleans no |
| `hyperpipe-opencode-shim.service` | inactive dead | disabled | `node /home/celos/Desktop/hyperpipe-dsh-app/opencode-shim/shim.mjs` | Env: `OPENCODE_BIN`; EnvironmentFile `.env` (ignore_errors=yes, key `OPENCODE_API_KEY`) | empty | `UMask=0077`; all other booleans no |
| `hyperpipe-openui.service` | active running | disabled | `/bin/bash /home/celos/Desktop/hyperpipe-dsh-app/openui-standalone/start-openui.sh` | Env: `OPENUI_FOREGROUND=1`; drop-in Env: `OPENUI_ENABLE_HARNESS=1`; no EnvironmentFile | empty | `UMask=0002`; all other booleans no |
| `hyperpipe-log-rotate.service` | inactive dead (oneshot) | static | `/home/celos/Desktop/hyperpipe-dsh-app/logs/rotate.sh` | none | empty | `UMask=0077` |
| `hyperpipe-log-rotate.timer` | active waiting | static | daily, `Persistent=true`, `RandomizedDelaySec=600` | n/a | n/a | n/a |
| `dsh-deepai-token.timer` | active waiting | static | every 5 min (`OnBootSec=2min`, `OnUnitActiveSec=5min`) | n/a | n/a | n/a |
| `dsh-deepai-token.service` | failed | static | `/home/celos/.local/bin/dsh-deepai-token-refresh` | drop-ins `10-hardening.conf`, `watchdog.conf` | empty | `UMask=0077`, `RestrictAddressFamilies=AF_UNIX AF_NETLINK AF_INET AF_INET6` |

- Unit file modes: most user units `664` (e.g. `hyperpipe-dsh-web.service`, `hyperpipe-opencode.service`, `hyperpipe-opencode-shim.service`, `hyperpipe-log-rotate.*`, `dsh-deepai-token.*`), `hyperpipe-openui.service` `600`. Drop-in conf files `600`.
- Drop-in paths: `hyperpipe-dsh-web.service.d/10-launch-token.conf`, `hyperpipe-opencode-shim.service.d/envfile.conf`, `hyperpipe-openui.service.d/override.conf`.

## Recommended actions (owner)

1. Resolve the backend ownership conflict (D1): stop the `super-anything` opencode/shim processes or point the hyperpipe units to the intended binary/ports, then start the units.
2. Enable the four app units (D2) after D1 is clean.
3. Add hardening to the app units (D3): `NoNewPrivileges=yes`, `PrivateTmp=yes`, `ProtectSystem=strict` with explicit `ReadWritePaths` for app data, `ProtectHome=read-only` or `tmpfs`, `RestrictAddressFamilies`; add `UMask=0077` to openui.
4. Move the DeepAI refresh to a root unit or grant the required access (D4); or stop the failing timer if the DeepAI lane is not used.
5. Fix the group-writable logs (D6) and chmod 600.
6. Decide on L5: rotate or remove the second opencode password. Rotate `OPENCODE_PASSWORD` in both `server-password` and `.opencode/opencode.env` together.
7. Commit or revert `plugins/ste-compressor/index.mjs` and clean the harness nested-repo dirty/Bak files (M2).
8. Keep the OpenUI harness-lane token gate on the backlog (D7 residual).
