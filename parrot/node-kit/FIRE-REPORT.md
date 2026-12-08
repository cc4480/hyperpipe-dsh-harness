# Fire report — every catalog binary

**Date:** 2026-11-30 · **Host:** Parrot Security 7.4 · **Catalog:** `catalog-compact.json` (5,333 entries)
**Evidence:** `/tmp/parrot-fire-full/fire.jsonl`, `rescue.jsonl`, `/tmp/parrot-fire-slow/rescue.jsonl`, `final-summary.json`

> **No Parrot OS files were moved, installed, removed, or reconfigured.** The sweep only
> executed each binary with a harmless probe (`--version`, `--help`, `-h`, `-V`), with
> stdin closed, `DISPLAY`/`WAYLAND_DISPLAY` unset, cwd in `/tmp`, and the process group
> killed after 2 s, 8 s, or 30 s depending on the pass. `dpkg --audit` is empty and the
> last apt transaction predates this work (2026-11-29).

## Result

| Status | Count | Meaning |
|---|---:|---|
| fires | **5,243** | spawned and exited within the timeout (any exit code) |
| partial | 68 | produced output, then kept running (GUI/Wine/REPL) |
| start-and-wait | 22 | spawned, no probe output, killed after 30 s |
| missing | **0** | every catalog path exists |
| spawn error | **0** | no ENOENT/EACCES/ENOEXEC |
| **total** | **5,333** | every entry covered exactly once |

5,201 entries produced output in the first two passes; the silent ones still exited
(still a successful spawn).

### By safety tier

| Tier | Fires | Partial | Start-and-wait | Total |
|---|---:|---:|---:|---:|
| local | 5,108 | 64 | 22 | 5,194 |
| network | 67 | 2 | 0 | 69 |
| destructive | 65 | 0 | 0 | 65 |
| gui | 3 | 2 | 0 | 5 |

## Passes

| Pass | Scope | Budget | Outcome |
|---|---|---|---|
| 1 | all 5,333 | 2 s | 4,899 fires, 434 timeouts, 0 missing |
| 2 | the 434 timeouts | 8 s | 333 fires, 66 partial, 35 waiting |
| 3 | the 35 waiting | 30 s, isolated HOME | **11 fires, 2 partial, 22 waiting** |

Pass 3 resolved the slow starters: `checkov`, `prowler`, `promptfoo`, `pysemgrep`,
`pacu`, `msf-msf_irb_shell`, `twofi`, `spiderfoot`, `kmail_clamav`,
`gr_filter_design`, `wapiti-install-headless-browser`. `display_qt` and `caido`
produced output then kept running (partial).

## The 22 that start and wait

These need a display, a server config, or a TTY. Classification is inferred from the
binary name and `file` type; they were not executed past the 30 s probe.

| Binary | Kind |
|---|---|
| anonsurf-gui | GUI |
| breeze-settings6 | GUI |
| eglgears_wayland, eglgears_wayland.x86_64-linux-gnu | GUI (Wayland test) |
| egltri_wayland, egltri_wayland.x86_64-linux-gnu | GUI (Wayland test) |
| es2gears_wayland, es2gears_wayland.x86_64-linux-gnu | GUI (Wayland test) |
| encryptpad | GUI |
| jconsole | GUI (Java) |
| johnny | GUI (John the Ripper) |
| kvantumpreview | GUI |
| nmapsi4 | GUI |
| plasma-browser-integration-host | desktop host |
| plasma-shutdown | desktop helper |
| synaptic-pkexec | GUI package manager |
| uniscan-gui | GUI |
| zuluPolkit | desktop helper |
| bcmserver | server |
| gopherd | server |
| mono-hang-watchdog | daemon |
| podmansh | interactive shell |

## The 68 partials

Produced output, then kept running. Mostly Wine helpers (`msiexec`, `regedit`,
`regsvr32`, `wineboot`, `wineconsole`, `winefile`, with `-stable` variants), desktop
apps (`armitage`, `dbeaver`, `deepai-code`, `logseq`, `maltego`, `starkiller`,
`zaproxy`, `webscarab`, `display_qt`, `caido`, ...), and interactive/daemon tools
(`instmodsh`, `ptked`, `ptksh`, `mariadb-secure-installation`, `snmpconf`,
`udp_server`, `unix_chkpwd`, `netexec`, `theharvester`, `slither`, ...).

Full list:

```
airgeddon, alsabat-test, analyzeHeadless, armitage, caido, claude-desktop, dbeaver,
deepai-code, dial_tone, display_qt, evilgrade, gitdiffview, hamster-sidejack,
instmodsh, kinfo, legion, llvm-PerfectShuffle-19, llvm-PerfectShuffle-21,
llvm-PerfectShuffle-22, logseq, maltego, mariadb-secure-installation, msfd, msiexec,
msiexec-stable, myth, netexec, ollydbg, onionshare, opencode-web, osmocom_fft,
osmocom_siggen_nogui, patator, plasma-localegen-helper, plasma_session, ptked, ptksh,
regedit, regedit-stable, regsvr32, regsvr32-stable, remmina-gnome, rocket, rsf.py,
rtlsdr-scanner, savi, scp-dbus-service, sirikali.pkexec, slither, snmp-bridge-mib,
snmpconf, starkiller, startplasma-wayland, svndiffview, theharvester, udp_server,
unhide.rb, unix_chkpwd, unix_update, webscarab, websploit, widget, wineboot,
wineconsole, wineconsole-stable, winefile, winefile-stable, zaproxy
```

## Agent access

The catalog is served by `node-kit/parrot-mcp.mjs`, a standalone MCP stdio server
(`search`, `info`, `help`, `run`), and by the app's own gateway (`search`,
`execute`). Verified over stdio:

```
help jq                       -> jq - commandline JSON processor [version 1.7]
run jq --version              -> jq-1.7
run prowler --version (30s)   -> Prowler 5.53.0
run nmap -sn 127.0.0.1        -> Host is up
run nmap -sn 8.8.8.8          -> ScopeGate denial, zero packets
```

`run` takes an optional `timeout_ms` (default 100 s, max 600 s), and `help`
falls back from `--help` to `-h`, both bounded at 15 s. A host that wants the
tools registers them itself; this repo does not edit another app.

## Reproduce

```sh
cd ~/.copilot/repos/parrot-ai
SWEEP_CONCURRENCY=12 SWEEP_TIMEOUT_MS=2000 node node-kit/sweep.mjs /tmp/parrot-fire-full
RESCUE_CONCURRENCY=10 RESCUE_TIMEOUT_MS=8000 \
  node node-kit/rescue.mjs /tmp/parrot-fire-full/fire.jsonl /tmp/parrot-fire-full
RESCUE_CONCURRENCY=6 RESCUE_TIMEOUT_MS=30000 RESCUE_ISOLATE_HOME=1 \
  node node-kit/rescue.mjs /tmp/parrot-fire-full/hangs.jsonl /tmp/parrot-fire-slow
```

## Remaining work

The 22 waiting entries cannot be proven with a CLI probe: they need `DISPLAY`, a server
config, or a TTY. A real end-to-end test would launch a display/server session and
exercise them there; that is outside this headless sweep and was not attempted.
