---
name: deepai-dsh-models
description: "Use when the DeepAI Code app was closed, restarted, or upgraded; when the DeepAI models disappear or fail in the DSH web app on 127.0.0.1:7790; when DEEPAI_TRANSPORT_TOKEN is stale; or when setting up, repairing, or verifying the DeepAI-to-DSH model bridge. Covers launching DeepAI Code, refreshing and mirroring the per-launch capability, the stable :39949 relay, the llm-pi-ai-deepai provider config, DSH restart/login URL handling, and verification of deepseek-v4.1-flash, deepseek-v4.1-flash-fast, and deepseek-v4.1-flash-1214."
---

# DeepAI Code → DSH web model bridge

Setup and recovery for serving the three DeepAI models in the DSH web app on
`http://127.0.0.1:7790`. Use this after DeepAI Code is closed/restarted, after
a reboot or upgrade, or when DeepAI models vanish from the DSH picker.

Do not print tokens, login URLs, or cookie jars into chat or logs. Refer to
credential files by name only.

## What the working wiring looks like

```
deepai-code.service (systemd user unit, WantedBy=graphical-session.target,
Restart=always)
  runs ~/.local/bin/deepai-code-run -> /opt/DeepAI Code/deepai-code
DeepAI Code app
  └─ server child: random loopback transport port + per-launch 64-hex bearers
       (some are text-only; at least one permits tool-enabled chat)
  └─ harness child (`--profile acp --patch .../deepai.patch.yml`, spawned lazily):
       holds a scoped Bearer in memory (NOT in argv/env/files)

~/.local/bin/dsh-deepai-token-refresh   (systemd user timer, every 1 minute)
  discovers the live transport port, scans the harness/server child memory
  (via sudo -n), and picks a capability by a free probe that requires
  tool-enabled chat on all three DSH models (model + tools + empty messages
  must return 400 "'messages' must be a non-empty array"; text-only tokens get
  403 "This harness cannot access this operation" and are rejected). Writes
  DEEPAI_TRANSPORT_TOKEN to:
    /home/celos/super-anything/.dsh-standalone/home/.credentials.yaml
  and records the port in:
    /home/celos/super-anything/.dsh-standalone/home/.deepai-transport.json

~/.local/bin/dsh-deepai-mirror-nextgen  (ExecStartPost of the token service)
  copies that token ref into:
    /home/celos/src/best-dsh/.dsh-home/.credentials.yaml

~/.local/bin/deepai-watchdog            (ExecStartPost of the token service)
  confirms the stored token is accepted by the live transport with tools on
  all three DSH models.

~/.local/bin/dsh-deepai-relay           (dsh-deepai-transport-relay.service)
  listens on 127.0.0.1:39949 and forwards to the current transport port with
  the current token from the stores above.

dsh-nextgen-web.service (systemd user unit, WantedBy=default.target,
Restart=always)
  runs ~/.local/bin/dsh-nextgen-web --foreground
DSH web app (best-dsh, DSH_HOME=/home/celos/src/best-dsh/.dsh-home, port 7790)
  per-process login URL -> /home/celos/src/best-dsh/.dsh-home/login-url.txt
  (mode 600), published by dsh-nextgen-web on every start
  profile provider `llm-pi-ai-deepai`:
    api: openai-completions
    apiKeyEnv: DEEPAI_TRANSPORT_TOKEN
    baseURL: http://127.0.0.1:39949/v1
```

All four parts are enabled user units with linger on: boot starts the DeepAI
Code app, DSH web, the relay, and the token timer without a login. Both apps
have `Restart=always`, so closing/crashing either one restores it automatically;
the token timer/mirror handles the fresh per-launch capability.

Because DSH points at the frozen relay `:39949`, restarting DeepAI Code does
**not** require restarting DSH. DSH only needs a restart when the provider
profile changes or DSH itself is not running.

## Quick recovery after DeepAI Code closes or restarts

Run the idempotent helper:

```sh
/home/celos/.agents/skills/deepai-dsh-models/scripts/recover.sh
```

It installs/updates the helpers and user units, starts `deepai-code.service`,
`dsh-nextgen-web.service`, the relay and the timer, takes over legacy manual
launches, refreshes and mirrors the token, starts/migrates DSH if it is down,
checks for automation drift, and verifies the DSH model catalog. Pass `--prompt`
to also send a real DSH prompt.

The manual steps are below if the helper cannot be used.

### 1. Check what is running

```sh
systemctl --user status deepai-code.service dsh-nextgen-web.service \
  dsh-deepai-token.timer dsh-deepai-transport-relay.service --no-pager
pgrep -af '/opt/DeepAI Code/deepai-code'
pgrep -af -- '--profile acp'
ss -ltnp 2>/dev/null | grep -E ':39949 |:7790 '
cat /home/celos/super-anything/.dsh-standalone/home/.deepai-transport.json
```

### 2. Start DeepAI Code if it is closed

Normally `deepai-code.service` (`Restart=always`, enabled for
`graphical-session.target`) already restarted it. Start the unit directly:

```sh
systemctl --user start deepai-code.service
journalctl --user -u deepai-code.service -n 30 --no-pager -o cat
```

`deepai-show` (desktop icon) prefers `systemctl --user start
deepai-code.service` when the unit is installed. Headless / direct fallback:

```sh
setsid env -u ELECTRON_RUN_AS_NODE T3CODE_DISABLE_AUTO_UPDATE=true \
  "/opt/DeepAI Code/deepai-code" >/dev/null 2>&1 </dev/null &
```

Wait until the app exposes a DeepAI-owned loopback port:

```sh
for i in $(seq 1 40); do
  ss -ltnp 2>/dev/null | grep -q deepai-code && break
  sleep 1
done
ss -ltnp 2>/dev/null | grep deepai-code
```

The harness child (`--profile acp`) is spawned lazily, so it may not exist
immediately after app start. The refresher scans every matching app child,
including the server child (`apps/server/dist/bin.mjs`), and keeps only a
capability that passes the free tool-enabled probe for all three models.
The transport is the DeepAI-owned loopback port that answers an unauthenticated
POST to `/chat/completions` with HTTP 403 `Model transport authentication
required.` A 404 on `/models` is normal.

### 3. Ensure helpers, services, timer, and relay are installed

```sh
/home/celos/super-anything/deploy/remote-access/bin/dsh-deepai-install --check
# if it reports DRIFT (or is missing):
/home/celos/super-anything/deploy/remote-access/bin/dsh-deepai-install
```

The installer copies scripts from `super-anything/deploy/remote-access/bin/`
into `~/.local/bin`, installs the user units/drop-ins (`dsh-deepai-*`,
`deepai-code.service`, `dsh-nextgen-web.service`), enables them plus linger,
starts the relay, timer, DeepAI Code service and DSH web service, and runs one
refresh. It is safe to re-run. The deploy copies and installed copies must
match — `--check` verifies helper contents, units, enablement and active state.

### 4. Refresh and mirror the per-launch token now

Do not wait for the timer after an app restart:

```sh
systemctl --user start dsh-deepai-token.service
journalctl --user -u dsh-deepai-token.service -n 20 --no-pager -o cat
/home/celos/.local/bin/deepai-watchdog
```

Expected: `up to date on :<port>` or `refreshed on :<port>`, then
`nextgen store already current` or `mirrored the current capability`, then
`token accepted on :<port>`. Token values are never printed.

Manual fallback if the unit fails:

```sh
/home/celos/.local/bin/dsh-deepai-token-refresh
/home/celos/.local/bin/dsh-deepai-mirror-nextgen
/home/celos/.local/bin/deepai-watchdog
```

`dsh-deepai-token-refresh` needs `sudo -n` because the app children are
non-dumpable. If it exits 3, check passwordless sudo and confirm the app's
command line matches the harness patterns (`deepai.patch.yml`,
`dsh/lib/bin.js`, `--profile acp`) or the server fallback
(`apps/server/dist/bin.mjs`).

### 5. Make sure the relay and DSH web app are up

```sh
systemctl --user enable --now \
  dsh-deepai-token.timer dsh-deepai-transport-relay.service \
  deepai-code.service dsh-nextgen-web.service
# Use the launcher for status/restart; it delegates to dsh-nextgen-web.service
# when the unit is installed and waits for the fresh login URL.
/home/celos/.local/bin/dsh-nextgen-web --restart
```

`dsh-nextgen-web` writes the current login URL (credential, mode 600) to
`/home/celos/src/best-dsh/.dsh-home/login-url.txt` and reports only that path
(never the URL itself). Restarting DSH invalidates the old login URL; never
reuse an old cookie. `dsh-nextgen-web --restart` kills a legacy manual listener,
restarts the systemd unit, and waits for the new URL file. `dsh-nextgen-web
--foreground` is the internal systemd entry point.

### 6. Verify

```sh
# Catalog: expects deepai in routableProviders, failures [], all three models
python3 /home/celos/.agents/skills/deepai-dsh-models/scripts/verify-dsh-deepai.py

# Optional full end-to-end prompt through DSH (slow, real model call)
python3 /home/celos/.agents/skills/deepai-dsh-models/scripts/verify-dsh-deepai.py --prompt
```

## Full / fresh setup

Use this when setting up on a clean checkout or after something major broke.

### 1. Install helpers and units

```sh
/home/celos/super-anything/deploy/remote-access/bin/dsh-deepai-install
/home/celos/super-anything/deploy/remote-access/bin/dsh-deepai-install --check
```

Important files:

| purpose | path |
|---|---|
| source helpers/units | `/home/celos/super-anything/deploy/remote-access/bin/` and `.../systemd/` |
| installed helpers | `/home/celos/.local/bin/dsh-deepai-{token-refresh,mirror-nextgen,relay}`, `/home/celos/.local/bin/deepai-watchdog`, `/home/celos/.local/bin/dsh-nextgen-web`, `/home/celos/.local/bin/deepai-code-run` |
| installed units | `/home/celos/.config/systemd/user/dsh-deepai-*`, `deepai-code.service`, `dsh-nextgen-web.service` |
| primary store | `/home/celos/super-anything/.dsh-standalone/home/.credentials.yaml` |
| nextgen DSH store | `/home/celos/src/best-dsh/.dsh-home/.credentials.yaml` |
| transport state | `/home/celos/super-anything/.dsh-standalone/home/.deepai-transport.json` |
| DSH profile patch | `/home/celos/src/best-dsh/.dsh-home/profiles/web/cordis.patch.yml` |
| DSH launcher | `/home/celos/.local/bin/dsh-nextgen-web` |
| DSH login URL (secret) | `/home/celos/src/best-dsh/.dsh-home/login-url.txt` |

The nextgen store must exist before the mirror can add the token. Starting DSH
once creates it if absent; otherwise ensure it has a `refs:` block.
`deepai-code.service` is enabled for `graphical-session.target` and
`dsh-nextgen-web.service` for `default.target`; both use `Restart=always` and
linger is on, so reboot/login brings the whole bridge up automatically.

### 2. Configure the DSH provider block

In `/home/celos/src/best-dsh/.dsh-home/profiles/web/cordis.patch.yml`, the
`- id: llm-pi-ai-deepai` entry must point at the relay and use only compat
fields accepted by `best-dsh`'s `llm-pi-ai` schema:

```yaml
- insert:
    - id: llm-pi-ai-deepai
      name: '@deepseek-ai/dsh-llm-pi-ai/provider'
      config:
        provider: deepai
        displayName: DeepAI
        api: openai-completions
        apiKeyEnv: DEEPAI_TRANSPORT_TOKEN
        baseURL: http://127.0.0.1:39949/v1
        reasoning: high
        defaultMaxTokens: 131072
        compat:
          supportsDeveloperRole: false
          supportsReasoningEffort: true
          supportsStrictMode: false
          requiresReasoningContentOnAssistantMessages: true
        models:
          - id: deepseek-v4.1-flash
            name: DeepSeek V4.1 Flash 1017
            contextWindow: 320000
            input:
              - text
              - image
            reasoningEfforts:
              'off': none
              low: low
              medium: medium
              high: high
              max: xhigh
            maxTokens: 131072
            compat:
              requiresReasoningContentOnAssistantMessages: true
          - id: deepseek-v4.1-flash-fast
            name: DeepSeek V4.1 Flash 1017 Fast
            contextWindow: 320000
            input:
              - text
              - image
            reasoningEfforts:
              'off': none
              low: low
              medium: medium
              high: high
              max: xhigh
            maxTokens: 131072
          - id: deepseek-v4.1-flash-1214
            name: DeepSeek V4.1 Flash 1214
            contextWindow: 320000
            input:
              - text
              - image
            reasoningEfforts:
              'off': none
              low: low
              medium: medium
              high: high
              max: xhigh
            maxTokens: 131072
```

Critical: **do not add `sendSessionAffinityHeaders` to `compat`.** In
`best-dsh`'s `llm-pi-ai`, `sendSessionAffinityHeaders` is a withheld field for
custom `openai-completions` routes; with it present the provider registers with
no serviceable models and `models/catalog` omits `deepai` entirely. The default
session-affinity behavior applies once the field is removed.

### 3. Start or restart DSH and verify

```sh
/home/celos/.local/bin/dsh-nextgen-web --restart
python3 /home/celos/.agents/skills/deepai-dsh-models/scripts/verify-dsh-deepai.py
python3 /home/celos/.agents/skills/deepai-dsh-models/scripts/verify-dsh-deepai.py --prompt
```

`models/catalog` is an authenticated RPC. The verification script logs in with
the current `login-url.txt` cookie and sends the gateway envelope:

```json
{"type":"client-request","rpcId":"...","method":"models/catalog","payload":{"args":{}}}
```

Expected: `routableProviders` includes `deepai` (alongside
`deepseek-official` and `openrouter`), `failures` is empty, and the `deepai`
group contains `deepseek-v4.1-flash`, `deepseek-v4.1-flash-fast`, and
`deepseek-v4.1-flash-1214`. A real DSH prompt must finish with an assistant
message and `turn/end` reason `completed`.

## Transport and relay smoke test

The relay adds the live bearer itself; a client does not send one. No `Origin`
header (the transport rejects requests carrying `Origin`).

```sh
curl -sS -m 60 http://127.0.0.1:39949/v1/chat/completions \
  -H 'content-type: application/json' \
  -d '{"model":"deepseek-v4.1-flash-1214","stream":false,"max_completion_tokens":32,"messages":[{"role":"system","content":"You are a coding agent."},{"role":"user","content":"Reply with exactly: OK"}]}'
```

The body may arrive as SSE `data:` lines even with `stream:false`; extract
`choices[0].delta.content` (or `message.content` if present). A request must
include a `system` message first. `/models` returning 404 is normal; only
`/chat/completions` and `/responses` are served.

## Traps and rules

- **Never print or paste** `DEEPAI_TRANSPORT_TOKEN`, `login-url.txt`, or the
  cookie jar. Report only that the token was accepted or its short digest.
- The app's `T3_DEEPAI_MODEL_TOKEN` environment value is **not** the wire
  credential. The refresh script scans the harness/server child memory for
  `Bearer <64hex>` and accepts only a capability that works with **tools** for
  all three target models; do not replace it with an env lookup or an
  empty-body-only validator. The server child also keeps text-only bearers that
  DSH rejects with `403 This harness cannot access this operation.`
- Keep the app and DSH under their systemd units (`deepai-code.service`,
  `dsh-nextgen-web.service`), not a manual terminal/systemd-run/setsid launch;
  the units supply boot enablement and `Restart=always`. If you find a legacy
  manual launch, `dsh-deepai-install`/`scripts/recover.sh` or
  `systemctl --user restart <unit>` migrates it. `dsh-deepai-install --check`
  fails if either service is inactive or not enabled.
- The transport port changes each app launch. Never hardcode it in the DSH
  profile; DSH must use `http://127.0.0.1:39949/v1`. The current transport port
  lives in `.deepai-transport.json`.
- The stored token is scoped to the DeepSeek harness. Non-DeepSeek models from
  `/home/celos/.deepai-code/userdata/deepai/pi/deepai/models.json` return
  `403 This model requires its assigned harness.` Only add models that have
  been verified end to end.
- Keep the unfiltered helper scripts in
  `super-anything/deploy/remote-access/bin/` in sync with `~/.local/bin`;
  `dsh-deepai-install --check` fails on drift and running the installer
  overwrites installed copies from deploy. Both mirror/relay must target
  `/home/celos/src/best-dsh/.dsh-home/.credentials.yaml`.
- Do not strengthen the token service hardening drop-in beyond `UMask=0077`
  without redesign: seccomp/address-family/mount restrictions set
  `NoNewPrivs`, which breaks the `sudo -n` re-exec the memory scan needs.
- After any DSH restart, refresh the cookie jar from the new `login-url.txt`;
  old login URLs and cookies are invalid. `dsh-nextgen-web --restart` now
  restarts the service and waits for the fresh URL file before returning.
- Keep `/tmp/nextgen-web-deepai.log` and `login-url.txt` mode 600 (the launcher
  does this; do not widen permissions when debugging, since they contain the
  login token).
- DeepAI Code launch/transport errors are transient occasionally; retry the
  relay request or DSH prompt once before changing configuration.
