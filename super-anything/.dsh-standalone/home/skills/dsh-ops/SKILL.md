---
name: dsh-ops
description: Operating knowledge for this DSH install — the gateway, its capability manifest, the binaries and search tools attached to it, the health/repair/audit loop, and the failure modes already learned the hard way. Load when working on this machine's harness, its gateway, or its tooling.
---

# DSH operations on this machine

Every fact below is verified by the command beside it. If a command no longer
produces what the fact claims, the fact is wrong and this file must be updated —
that is the whole point of it.

## Layout

| Thing | Path |
|---|---|
| Gateway (bootstrap + core) | `~/super-anything/.mcp-cli-bridge/codemode/` |
| Capability manifest (source of truth) | `.mcp-cli-bridge/manifest.json` |
| Generated configs | `codemode/upstreams.json`, `tools.json` (bridge root), `codemode/binaries.json` |
| Operations journal | `~/Desktop/anything/dsh-operations.jsonl` |
| Self-check / evals / repair / audit facts | `~/Desktop/anything/dsh-selfcheck.sh`, `dsh-evals.sh`, `dsh-repair.sh`, `dsh-audit-facts.sh` |
| Service | `dsh-web.service` (systemd user unit) |

Verify: `systemctl --user is-active dsh-web.service`

## Adding a capability

Edit `manifest.json` (never the generated files), then:

```sh
cd ~/super-anything/.mcp-cli-bridge
node caps.mjs gen && node caps.mjs verify
node caps.mjs doctor
```

then `refresh` the gateway. Verify: `node caps.mjs verify` prints `ok: 12 upstreams, ...`.

Per-app guidance lives in `manifest.json` under `guidance:`. `node caps.mjs map`
renders `capability-map.json` (app -> domain, tool list, entry points, wiring)
and one skill per wired app at `$DSH_HOME/skills/cap-<app>/SKILL.md`. The map is
built from the live catalog, so it cannot drift from what the gateway serves;
`caps.mjs map --check` fails on drift and runs inside the self-check. Each
`cap-<app>` skill carries a playbook: trigger phrases, ordered tool calls and
gates; `cap-routing` maps user phrases to the right app.
Verify: `node ~/super-anything/.mcp-cli-bridge/caps.mjs map --check` prints
`ok: capability map and 13 app skills match the manifest`.

New skill directories are indexed when a session starts, not mid-session: after
`caps.mjs map`, the `cap-*` skills become visible to agents in a new session
(no service restart needed).

## Gateway behaviour worth knowing

- **Config hot-reloads.** Changing `upstreams.json` (or anything that regenerates it)
  is picked up automatically; no restart. Verify: `mcp__codemode__status` shows
  `reloadedThisCall` or a fresh `config.mtime`.
- **Core hot-reloads in place.** `core.mjs` changes are re-imported every 5 s without
  dropping the MCP connection. Verify: `[codemode] core-reloaded` in the journal.
- **Bootstrap does not.** `server.js` owns the server and transport; changing it needs
  a restart. Verify: `wc -l .../server.js` stays ~60 lines.
- **A process swap is impossible.** The MCP client ties its connection to the child's
  lifetime; a self-exec yields `Not connected`. Do not retry that approach.
- **Truncation breaks JSON.** Results cap at 24 000 chars and a cut JSON body is
  invalid. Bound the tool's own output instead (see `searx_search.sh`).
- **Staleness is derived.** A catalog older than its config counts as stale.
  Verify: `mcp__codemode__status` → `catalog.stale` false.
- **The heartbeat only moves on activity.** `.status.json` is written at boot and
  after `execute` / `refresh` / `status`, so an idle gateway looks stale. The
  self-check treats staleness as fatal only when no `node .../codemode/server.js`
  process is alive. Verify: `pgrep -af 'node .*server\.js$'` shows one with cwd
  `.../codemode`.

## Binary Anything

`binary-anything` is the app-owned code-mode path to local executables: one
`binary_list` / `binary_info` / `binary_help` / `binary_run` surface over
`~/super-anything/repos/binary-anything/binaries.json`, instead of an MCP
server per app. It carries the 17 system binaries plus app CLIs
(craft-anything, rust-anything, parse-anything, rea, rea-android).
`binbridge` stays as the stable built-in over 17 binaries; both paths remain.
Add new binaries to binary-anything, keep binbridge for existing callers.
Verify: `codemode.call('binary-anything.binary_run', {name:'jq', args:['--version']})`
returns jq's version with exit 0.

## Binaries and search

- Whitelisted binaries: `binbridge.list_binaries`; run with `binbridge.run_binary {name, args}`; non-whitelisted are refused.
- `gobuster --version` (bare `version` prints `No help topic for 'version'` yet still
  exits 0, so check the text, not the exit code); `nikto -Version`.
- `parse_document` uses a venv at `~/tools/parse-venv`; the gateway config expects it (bounded to `lite` engine).
- SearXNG runs in podman at `127.0.0.1:8080` (JSON API on). The tool is
  `/home/celos/tools/searx_search.sh`; it returns at most 8 results.
  Verify: `curl -s -o /dev/null -w '%{http_code}' 'http://127.0.0.1:8080/search?q=t&format=json'` → 200
- The wrapper exits non-zero with a message when the backend is down. Never let a
  wrapper exit 0 with empty stdout: cli-bridge renders that as the literal string
  `exit status 0`, so callers report `Unexpected token 'e'` instead of the real cause.
- A container started from a DSH tool call keeps its conmon in a
  `dsh-subprocess-<dsh-web-pid>-*.scope`. When dsh-web.service restarts, that scope
  is torn down and the container dies (observed at 10:46:53 and 11:55:39, exit 0).
  Start it detached: `systemd-run --user --scope --collect --unit="searxng-live-$(date +%s)" podman start searxng`;
  verify with `systemctl --user list-units 'searxng-live-*'` (one active scope).
  `dsh-repair.sh` does this automatically when the self-check says `searxng not answering`.
  `podman inspect searxng --format '{{.HostConfig.RestartPolicy}}'` is `{always 0}`,
  but that is conmon-level and conmon is what died; the detached scope is the fix.
  Recreating the container with `podman run`/`podman rm -f` from a tool call puts
  conmon back in the session scope — re-detach after any recreation.
- DeepSeek `web_search` is the model-integrated path; prefer it, SearXNG is the fallback.

## Desktop control (alterego)

The `alterego` upstream is a local pc-agent (109 MCP tools) reached through
`pc-agent-stdio.py`, which starts it with `PC_BRIDGE_PROVIDER=linux` on a free
port. Before 2026-11-29 no linux provider existed, so every tool failed even
though `listTools` showed 109 — a listTools probe cannot detect that.
Verify: `PC_BRIDGE_PROVIDER=linux PYTHONPATH=/home/celos/super-anything/repos/alterego/pc-agent /home/celos/parrot-ai/venv/bin/python -c "from seams import registry; print(registry.resolve('system_info')())"` prints Linux.

- Provider code: `~/super-anything/repos/alterego/pc-agent/seams/providers/linux/`.
  Re-exported shared modules (files/tasks/macros/recon/misc) are pure stdlib.
- Window list/control on KWin Wayland: a generated KWin script over
  `qdbus6 org.kde.KWin /Scripting` whose `print()` lands in the user journal;
  the shim reads it back by unique marker. Window handles are stable 32-bit
  hashes of KWin's QUuid, not real hwnds.
- Screenshot uses `spectacle -b -n -o` (Wayland) or ImageMagick `import` (X11);
  clipboard uses klipper DBus; CDP uses `google-chrome` with a dedicated
  profile under `~/.local/share/alterego/cdp-profiles`.
- Profile jail is the *account* home (`pwd.getpwuid(uid).pw_dir`), because the
  DSH service injects a portable `$HOME`; the shim exports
  `PC_BRIDGE_PROFILE_ROOT` so shared modules jail correctly.
  Verify: `alterego.shell_exec` prints `root=/home/celos` for
  `$PC_BRIDGE_PROFILE_ROOT`.
- Honest gaps, by design: `uia_*` (Windows UIA), `mouse_scroll` (ydotool has no
  wheel), `idle_seconds` (KDE Wayland does not report logind IdleHint),
  `shell_pwsh`/supervisor tools (Windows-only), and `wait_for element|text`.
- Hot reload is on by default: an in-process watcher reloads changed provider
  modules into the running registry (debounced, ~1.5s). Control it with
  `alterego.hot_reload {action: status|enable|disable|trigger}`; `status`
  reports `reloads` and `last_files`. Edits to `seams/registry.py` or the
  top-level modules still need a shim restart.
  Verify: edit any file under `seams/providers/linux/`, call a tool, then read
  `alterego.hot_reload status` — `reloads` increments and the edit is live.
- Keyboard/mouse injection needs uinput: `sudo usermod -aG input celos`, log
  out/in, then `systemctl --user enable --now ydotoold`. Until then those tools
  raise that exact instruction.
  Verify: `ls -l /run/user/1000/.ydotool_socket`.
- Bridge control: `~/Desktop/anything/dsh-bridge.sh restart` kills the shim, its child, and
  orphaned pc-agent servers (SIGTERM skips the shim's cleanup, so children leak);
  `dsh-bridge.sh status` shows pids, a 104-definition provider check, and the
  gateway heartbeat. Restart is lazy: the gateway respawns on the next alterego
  call, so the script ends at DOWN and flips to RUNNING after one tool call.
  Verify: `~/Desktop/anything/dsh-bridge.sh status` prints `bridge : RUNNING`.
- Regression guard: `dsh-selfcheck.sh` resolves all 104 definitions and calls
  `system_info`; a broken provider fails the health loop.
  Verify: `sh ~/Desktop/anything/dsh-selfcheck.sh` prints `ok alterego linux provider implements all definitions`.


## Health loop

```sh
sh ~/Desktop/anything/dsh-selfcheck.sh        # 32 checks (one line each), rc 0 = green
sh ~/Desktop/anything/dsh-evals.sh            # 13 behavioural assertions, rc 0 = pass
sh ~/Desktop/anything/dsh-evals.sh --fast     # 11-assertion subset the watchdog runs
sh ~/Desktop/anything/dsh-conform.sh          # protocol conformance, rc 0 = L3
sh ~/Desktop/anything/dsh-audit-facts.sh      # read-only facts for an independent audit
tail -5 ~/Desktop/anything/dsh-health.log     # watchdog history (15 min)
```

`dsh-repair.sh` self-repairs manifest drift, stale catalogs and a stopped SearXNG;
it escalates restart-class gateway failures on purpose.

The self-check also enforces loop liveness: newest `audits/audit-*.md` <= 2 days,
newest `improvements/improve-*.md` <= 8 days, `dsh-health.log` written <= 20 min ago.
Verify: `sh ~/Desktop/anything/dsh-selfcheck.sh | grep -A3 'loop liveness'`.
The watchdog runs `dsh-evals.sh --fast` every 15 min and journals a behaviour
regression; the full 13-assertion suite stays manual.

## Getting the GUI URL

The token rotates every restart and is logged, not printed to the terminal:

```sh
journalctl --user -u dsh-web.service --since "-1h" | grep -o 'http://127.0.0.1:7777/?token=[^ ]*'
```

## Lessons that cost time

- A check that computes a value but never fails on it is decoration. Enforce thresholds.
- `$?` after a pipe reports the last command, not the one you care about.
- Mechanical file splitting eats whatever sits inside the cut range — diff function coverage after.
- A pre-existing bug found mid-task is still worth fixing, but say so rather than folding it in silently.
- A liveness check that reads a file written only on activity measures idleness, not
  death. Pair it with a live-process check or it pages on every quiet hour.
- Anything launched from a tool call is inside the session's cgroup; a service
  restart takes it down. Detach long-lived helpers with `systemd-run --user --scope`.
- Silent success is a lie: `exit 0` with no output becomes `exit status 0` one layer
  up. Wrappers must fail loudly and name the expected value.
- Key a repair branch on the `FAIL` line, not on a noun: `grep "gateway:"` also
  matched the always-printed `ok gateway: …`, so every unrelated failure was
  escalated as a heartbeat problem. Match `^  FAIL  gateway:`.
