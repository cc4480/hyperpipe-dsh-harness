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
| Gateway (bootstrap + core) | `~/.deepai-code/scratch/2026-11-29-*/.mcp-cli-bridge/codemode/` |
| Capability manifest (source of truth) | `.mcp-cli-bridge/manifest.json` |
| Generated configs | `codemode/upstreams.json`, `tools.json` (bridge root), `codemode/binaries.json` |
| Operations journal | `~/Desktop/dsh-operations.jsonl` |
| Self-check / evals / repair / audit facts | `~/Desktop/dsh-selfcheck.sh`, `dsh-evals.sh`, `dsh-repair.sh`, `dsh-audit-facts.sh` |
| Service | `dsh-web.service` (systemd user unit) |

Verify: `systemctl --user is-active dsh-web.service`

## Adding a capability

Edit `manifest.json` (never the generated files), then:

```sh
cd ~/.deepai-code/scratch/2026-11-29-*; cd .mcp-cli-bridge
node caps.mjs gen && node caps.mjs verify
```

then `refresh` the gateway. Verify: `node caps.mjs verify` prints `ok: 10 upstreams, ...`.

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

## Health loop

```sh
sh ~/Desktop/dsh-selfcheck.sh        # 32 checks (one line each), rc 0 = green
sh ~/Desktop/dsh-evals.sh            # 13 behavioural assertions, rc 0 = pass
sh ~/Desktop/dsh-evals.sh --fast     # 11-assertion subset the watchdog runs
sh ~/Desktop/dsh-conform.sh          # protocol conformance, rc 0 = L3
sh ~/Desktop/dsh-audit-facts.sh      # read-only facts for an independent audit
tail -5 ~/Desktop/dsh-health.log     # watchdog history (15 min)
```

`dsh-repair.sh` self-repairs manifest drift, stale catalogs and a stopped SearXNG;
it escalates restart-class gateway failures on purpose.

The self-check also enforces loop liveness: newest `audits/audit-*.md` <= 2 days,
newest `improvements/improve-*.md` <= 8 days, `dsh-health.log` written <= 20 min ago.
Verify: `sh ~/Desktop/dsh-selfcheck.sh | grep -A3 'loop liveness'`.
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
