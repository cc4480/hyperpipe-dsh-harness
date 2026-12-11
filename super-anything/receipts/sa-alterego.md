# Receipt: sa-alterego — N10 alterego dead-wired + opencode-shim/start.sh

- Agent: sa-alterego (parent: lead). Date: 2026-12-11 (America/Chicago).
- Timeline: tree=tree-a8eedc9a1582cd70; task=n10-startsh.
- Result: OK. Investigation complete. One comment-only edit made. No service started, no credential touched, no commit.

## 1. N10 facts — why :8765 is dead

1. No listener on :8765 and no alterego process. Receipt: `ss -ltn` (2026-12-11 ~10:19 CST) shows no 8765; `ps aux | grep -i alterego` empty. Confirms PHASE0-MEASUREMENTS.md:113-119 probe (Dec 11 ~09:00: :8765 REFUSED).
2. A system unit EXISTS (audit N10 said "no unit"; it checked user scope only): /etc/systemd/system/alterego-pc-agent.service, mtime 2026-12-07 13:28:21 -0600. State: loaded, disabled, preset enabled; inactive (dead). Receipt: `systemctl status alterego-pc-agent.service`.
3. The unit is broken even if started: ExecStart (line 11) = /home/celos/alterego/.venv/bin/python /home/celos/alterego/pc-agent/server.py. Path /home/celos/alterego does not exist (`ls`: No such file or directory). Real code: /home/celos/super-anything/repos/alterego/pc-agent. Real venv: /home/celos/super-anything/.venv-pcagent (Python 3.12.3; mcp 2.3.0, uvicorn 0.56.0, starlette 1.10.0 present).
4. The unit env is also stale: WorkingDirectory=/home/celos (line 8); APPDATA=/home/celos/codemode-gateway/run (line 9) — /home/celos/codemode-gateway does not exist. It lacks PC_BRIDGE_PROVIDER=linux, PYTHONPATH, and the .homes/pc-agent APPDATA that the retired unit had.
5. The gateway unit wants it: /etc/systemd/system/codemode-gateway.service lines 3-4: After=network.target alterego-pc-agent.service; Wants=alterego-pc-agent.service. But codemode-gateway.service is disabled + inactive, and its WorkingDirectory=/home/celos/codemode-gateway (line 8) does not exist. codemode-proxy.service: disabled + inactive. No gateway.mjs process runs locally.
6. The working provider was retired: /home/celos/Desktop/hyperpipe-dsh-app/backups/retired-units-20261209/anything-alterego.service (user unit, retired 2026-12-09). It had correct paths: WorkingDirectory=/home/celos/super-anything/repos/alterego/pc-agent; ExecStart=/home/celos/super-anything/.venv-pcagent/bin/python server.py; APPDATA=/home/celos/super-anything/.homes/pc-agent; PC_BRIDGE_PORT=8765. It also set PC_BRIDGE_PERMISSION_MODE=dontAsk + PC_BRIDGE_FULL_ACCESS=1 (audit H6 fail-open posture). Its log: .assembly/alterego-pc-agent.log (last entries: StreamableHTTP session manager shut down).
7. Consumer config expects loopback :8765: .mcp-cli-bridge/manifest.json:139-153 and .mcp-cli-bridge/codemode/upstreams.json:137-151 define upstream "alterego" as stdio -> ${CODEMODE_ROOT}/../pc-bridge-remote-stdio.py with PC_BRIDGE_URL=http://127.0.0.1:8765 (upstreams.json:145) and PC_BRIDGE_TOKEN_FILE=/home/celos/super-anything/.homes/pc-agent/bridge-token (:146).
8. The loopback URL is a recent switch: `git log -S "127.0.0.1:8765"` -> commit 3388c1b "Audit remediation (2026-12-10): Fixes 1-8 from AUDIT.md". Backup .mcp-cli-bridge/codemode/upstreams.json.bak-20261209-alterego:145 still has the tailnet URL http://100.104.33.79:8765. pc-bridge-remote-stdio.py:3-16 docstring: it fronts the REAL Windows PC bridge over the tailnet and "replaces the local Linux-provider stand-in (pc-agent-stdio.py)". It exits 1 when the bridge is unreachable (honest failure, as audit N10 states).
9. The fixed local-launch shim is referenced by no config: .mcp-cli-bridge/pc-agent-stdio.py (148 lines) spawns repos/alterego/pc-agent/server.py with .venv-pcagent python (:32), random per-boot token (:31), seed_token() writes .homes/pc-agent/pc-mcp-bridge/session_token 0600 (:41-50), dontAsk only via opt-in PC_BRIDGE_ALLOW_DONTASK=1 (:96-102). It binds a RANDOM FREE PORT (:35-38, :81), not 8765. No manifest/upstreams entry points to it.
10. Token models conflict (audit N10 note confirmed structurally; token contents NOT read): the remote shim presents the static .homes/pc-agent/bridge-token; server.py authenticates against APPDATA/pc-mcp-bridge/session_token (server.py:220); seed_token() overwrites session_token each boot. Wiring remote-shim -> local pc-agent would fail auth unless the static token is paired. Files present: .homes/pc-agent/{bridge-token, pc-mcp-bridge/{events,heartbeat.txt,session_token}} (names only).
11. Server defaults: repos/alterego/pc-agent/server.py:60 HOST=PC_BRIDGE_HOST or 127.0.0.1; :61 PORT=PC_BRIDGE_PORT or 8765.
12. Live gateway is remote: PHASE0-MEASUREMENTS.md:113-119 — "gateway runs on the Parrot box; no egress permitted". parrot/node-kit/watchdog.sh:29-45 restores pc-agent only in a node-dir layout ($BASE/pc-agent/server.py + $BASE/venv/bin/python); that layout is not this workspace. MASTER-BLUEPRINT.md:189-191 wants mcpn-proxy in front of :8765.
13. Legacy shim also stale: .mcp-cli-bridge/alterego-stdio.py:17 expects repos/alterego/bridge/mock_mcp_server.py; repos/alterego contains only pc-agent (no bridge/).

## 2. N10 cause

Cause: the local :8765 provider (user unit anything-alterego.service) was retired 2026-12-09; its replacement system unit alterego-pc-agent.service (2026-12-07) is disabled and points at nonexistent /home/celos/alterego paths; consumer config was switched to loopback :8765 on 2026-12-10 (3388c1b) without any local provider; the local gateway stack is disabled with a missing WorkingDirectory. Desktop capability is therefore unreachable locally; the remote-shim design (Windows PC over tailnet) is the documented alternative.

## 3. N10 why no fix was implemented (rules + design)

- Repairing the system unit needs a root edit of /etc/systemd/system/alterego-pc-agent.service (outside workspace) plus enable + start. Hard rules forbid service starts and out-of-workspace edits.
- Reinstalling the retired user unit needs a write to ~/.config/systemd/user (outside workspace) + start, and would restore the H6 dontAsk/FULL_ACCESS posture.
- Switching the upstream to pc-agent-stdio.py is an in-workspace config edit, but it is design-dependent (remote Windows bridge vs local Linux stand-in; random port vs blueprint/watchdog expectation of :8765) and cannot be tested under the rules: a test spawns server.py (live server) and seed_token() rotates session_token (credential change). Both forbidden.
- Per task instruction: report a proposal; do not fabricate or start a service.

## 4. N10 proposals (owner decision required)

- Option A — repair the system unit (owner, root). Set in /etc/systemd/system/alterego-pc-agent.service: WorkingDirectory=/home/celos/super-anything/repos/alterego/pc-agent; ExecStart=/home/celos/super-anything/.venv-pcagent/bin/python server.py; Environment=PC_BRIDGE_PROVIDER=linux, PC_BRIDGE_PORT=8765, APPDATA=/home/celos/super-anything/.homes/pc-agent, PC_BRIDGE_PROFILE_ROOT=/home/celos, PYTHONPATH=/home/celos/super-anything/repos/alterego/pc-agent. Do NOT carry dontAsk/FULL_ACCESS from the retired unit. Then daemon-reload + enable --now (owner action). Also fix the static-token pairing (bridge-token vs session_token) or the remote shim will 401. codemode-gateway.service additionally needs its missing /home/celos/codemode-gateway WorkingDirectory resolved before the local chain can run.
- Option B — local-launch upstream (owner design decision, in-workspace). Point manifest.json:139-153 and codemode/upstreams.json:137-151 at .mcp-cli-bridge/pc-agent-stdio.py (per-boot token, ask-mode default, random free port). No systemd needed; alterego tools work when the gateway spawns the upstream. Consequence: :8765 stays unused, which conflicts with MASTER-BLUEPRINT.md:189-191 (mcpn-proxy in front of :8765) and watchdog.sh 8765 health checks. Owner must pick the canonical design.
- Option C — restore the remote design. Set PC_BRIDGE_URL back to http://100.104.33.79:8765 (value in upstreams.json.bak-20261209-alterego:145) in both configs, and confirm tailnet reachability + paired bridge-token. This matches pc-bridge-remote-stdio.py docstring intent. Needs owner/egress decision; not testable from this session.
- Recommendation: decide A-vs-B-vs-C first (canonical provider location). A and C keep :8765; B removes the need for it. Do not re-enable the retired dontAsk unit as-is.

## 5. start.sh — tracked vs live

- Tracked: /home/celos/super-anything/opencode-shim/start.sh — 301 B, 7 lines before edit; setsid nohup node shim.mjs from its own folder, Node 22 via nvm. Added in commit 0ca1f7f (2026-12-10, 7 insertions). Tracked, clean before this task.
- Live: /home/celos/Desktop/hyperpipe-dsh-app/opencode-shim/start.sh — 620 B, 9 lines; set -euo pipefail; systemctl --user reset-failed + start hyperpipe-opencode-shim.service; prints MainPID. Committed f088372 (2026-12-11) in the app repo; clean.
- Live context verified: ~/.config/systemd/user/hyperpipe-opencode-shim.service is enabled + active (running) since 2026-12-11 07:49:07 CST, MainPID 201470 = node .../Desktop/hyperpipe-dsh-app/opencode-shim/shim.mjs, listening 127.0.0.1:3460. Drop-in envfile.conf: EnvironmentFile=-.../opencode-shim/.env. Requires=hyperpipe-opencode.service (opencode serve :4096, pid 1604, running).
- The workspace launcher belongs to the RETIRED context: backups/retired-units-20261209/anything-opencode-shim.service had WorkingDirectory=/home/celos/super-anything/opencode-shim (retired 2026-12-09, replaced by the hyperpipe unit).
- Code mirror is exact: cmp shows shim.mjs, shim-lib.mjs, model-capabilities.mjs, sync-model-capabilities.mjs, shim-lib.test.mjs, sync-model-capabilities.test.mjs byte-identical between workspace and live. Only start.sh, .env (live only), and logs differ.

### Reconciliation

- Implemented (clearly safe, comment-only): 4 comment lines added to the tracked start.sh stating it is the standalone super-anything launcher, naming the canonical live launcher/unit, and warning that running it on the hyperpipe host races the live unit for port 3460. Receipt: `git diff -- opencode-shim/start.sh` = 4 insertions, 0 deletions; `bash -n` OK; mode 100755 unchanged. No behavior change.
- NOT done (owner decision): unifying the two scripts. Overwriting tracked with live would make the workspace launcher start the Desktop unit (wrong folder for a standalone deploy; hyperpipe-* units are not in super-anything deploy/). Overwriting live with tracked would bypass systemd and race port 3460 (the live header explicitly warns). Proposal: keep one launcher per context; if super-anything is deployed standalone, give it its own systemd unit template under deploy/systemd/ instead of nohup; keep the Desktop script as canonical for this host.

## 6. Not checked

- Token file contents (bridge-token, session_token): deliberately never read or printed.
- Remote Parrot box gateway/alterego state: no egress permitted (PHASE0-MEASUREMENTS.md:113-119).
- Whether /home/celos/alterego ever existed (pre-move history).
- ui/api consumer behavior for alterego (out of scope).
- Gateway hot-reload semantics for upstreams.json (core.mjs out of scope).
- pc-agent test suite: not run (tests spawn servers / touch tokens; forbidden under task rules).

## 7. STE report

Result: OK
Facts: :8765 has no listener and no process (ss/ps, 2026-12-11). System unit /etc/systemd/system/alterego-pc-agent.service is disabled + inactive; its ExecStart path /home/celos/alterego does not exist. codemode-gateway.service Wants it but is disabled with missing WorkingDirectory /home/celos/codemode-gateway. The correct provider unit anything-alterego.service was retired 2026-12-09 (backup kept). Configs manifest.json:139-153 and upstreams.json:137-151 point to pc-bridge-remote-stdio.py at loopback :8765 (switched in 3388c1b); the fixed local shim pc-agent-stdio.py is referenced nowhere and uses a random port. Tracked start.sh (301 B nohup) matches the retired workspace context; live start.sh (620 B systemd) matches the active hyperpipe-opencode-shim.service (MainPID 201470, :3460). Shim code files are byte-identical mirrors. One comment-only edit (4 lines) made to tracked start.sh; bash -n OK.
Cause: local provider retired 2026-12-09; replacement unit disabled with stale paths; consumer switched to loopback without a provider. start.sh divergence comes from the Dec 9 workspace-to-Desktop migration.
Not checked: token contents; remote Parrot box state; /home/celos/alterego history; ui/api consumers; gateway hot-reload; pc-agent test suite.
