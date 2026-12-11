# Harness version alignment

Audit date: 2026-12-07. Scope: the DeepSeek Harness checkout at
`/home/celos/deepseek-harness`, the SDK install at `/home/celos/tools/dsh-sdk`,
and the embedded tree at `/home/celos/super-anything/.dsh-standalone` plus its
`web` profile.

## 1. Current state

| Component | Version | Location / evidence |
|---|---|---|
| Checkout monorepo | `0.2.3-alpha.4` | `/home/celos/deepseek-harness/package.json` (`@deepseek-ai/dsh-root`) |
| SDK host install | `0.2.3-alpha.4` | `/home/celos/tools/dsh-sdk`; `@deepseek-ai/dsh` declared `^0.2.3-alpha.4`, lockfile resolves `0.2.3-alpha.4` |
| Active web host | `0.2.3-alpha.4` | PID 99176, Node v24.22.3, running `tools/dsh-sdk/.../@deepseek-ai/dsh/lib/bin.js` |
| Embedded tree | `0.2.3-alpha.3` | `.dsh-standalone/package.json` pins `@deepseek-ai/dsh` `^0.2.3-alpha.3`; installed copy is `0.2.3-alpha.3` |
| `web` profile plugins | `0.2.3-alpha.3` | two packages, exempted (section 3) |

### Running web process

`ps -o pid,lstart,cmd -p 99176` and `/proc/99176/cmdline`:

```
/home/celos/.nvm/versions/node/v24.22.3/bin/node \
  /home/celos/tools/dsh-sdk/node_modules/@deepseek-ai/dsh/lib/bin.js \
  --profile web --port 7777 --host 192.168.1.100 \
  --public-url http://192.168.1.100:7777/ \
  --trusted-host 192.168.1.100 --no-open
```

- `DSH_HOME=/home/celos/super-anything/.dsh-standalone/home`
  (from `/proc/99176/environ`).
- Working directory: `/home/celos/super-anything/.dsh-standalone`.
- `/proc/99176/maps` references `/home/celos/tools/dsh-sdk` only (11 mappings);
  no code from `.dsh-standalone/node_modules` is mapped.
- The runtime version is confirmed `0.2.3-alpha.4`: the launched `dsh`
  package manifest is `0.2.3-alpha.4`, and the SDK install contains
  `@deepseek-ai/dsh@0.2.3-alpha.4`.

The `.dsh-standalone` tree supplies `DSH_HOME` (profiles, sessions, skills,
storage) and an alpha.3 runtime install, but the executing host comes from
`tools/dsh-sdk`.

Other running hosts, for completeness: PID 92045 (`web`, same SDK, started
20:49) and PID 128666 (`studio`, same SDK, running under Node v22.23.5, which
is outside the checkout's `engines` range `^24.22.3 || >=26.13.1`).

## 2. SDK packages vs checkout packages

Method: every `tools/dsh-sdk/node_modules/@deepseek-ai/*/package.json` was
compared by `name` + `version` against every `package.json` found under
`/home/celos/deepseek-harness/packages` (recursive; 444 manifests, of which 7
are typert generator fixtures with no `version` and 2 are `@local/*` demo
packages).

| Result | Count |
|---|---:|
| Same name and version | 369 |
| Same name, SDK **older** | 0 |
| Same name, SDK **newer** | 0 |
| Present only in SDK | 13 |
| Present only in checkout (`packages/`) | 68 (66 `@deepseek-ai/*` + 2 `@local/*`) |

**No shared package differs in version.** There is no older/newer pin to fix.

### SDK-only packages (13)

| Package | SDK version | Checkout location |
|---|---|---|
| `@deepseek-ai/cordis` | 4.2.0-alpha.3 | `vendor/cordis` |
| `@deepseek-ai/cordis-plugin-group` | 1.2.0-alpha.3 | `vendor/group` |
| `@deepseek-ai/cordis-plugin-include` | 1.2.0-alpha.3 | `vendor/include` |
| `@deepseek-ai/cordis-plugin-loader` | 1.2.0-alpha.3 | `vendor/loader` |
| `@deepseek-ai/cordis-plugin-timer` | 1.3.0-alpha.3 | `vendor/timer` |
| `@deepseek-ai/cosmokit` | 1.10.0-alpha.3 | `vendor/cosmokit` |
| `@deepseek-ai/dsh` | 0.2.3-alpha.4 | `apps/cli` |
| `@deepseek-ai/dsh-web-frontend` | 0.2.3-alpha.4 | `apps/web` |
| `@deepseek-ai/libreoffice-kit` | 0.2.4 | not in this checkout |
| `@deepseek-ai/libreoffice-kit-linux-x64-glibc` | 0.2.4 | not in this checkout |
| `@deepseek-ai/node-addon-system` | 0.1.2 | `native/system/packages/entry` |
| `@deepseek-ai/node-addon-system-linux-x64` | 0.1.2 | `native/system/packages/linux-x64` |
| `@deepseek-ai/schemastery` | 3.20.0-alpha.3 | `vendor/schemastery` |

These are outside `packages/` in the checkout (workspace roots `apps/*`,
`vendor/*`, `native/system`), or in the case of the libreoffice kits are
separate product artifacts. Their versions match the checkout where a
counterpart exists.

### Checkout-only packages (68)

These are not dependencies of this SDK install, so no version comparison
applies. Most are platform-specific, IM/connector products, testkit/mock
helpers, or optional bundles. Notably the two subagent product plugins are in
this group: the SDK ships no copy, and the `web` profile installs them
separately (at `0.2.3-alpha.3`).

<details>
<summary>Full list</summary>

```
@deepseek-ai/dsh-agent-loop-testkit@0.2.3-alpha.4
@deepseek-ai/dsh-browser-use@0.2.3-alpha.4
@deepseek-ai/dsh-client-config@0.2.3-alpha.4
@deepseek-ai/dsh-client-store@0.2.3-alpha.4
@deepseek-ai/dsh-client-test-runtime@0.2.3-alpha.4
@deepseek-ai/dsh-client-ui-im-connector@0.2.3-alpha.4
@deepseek-ai/dsh-client-ui-sidechat@0.2.3-alpha.4
@deepseek-ai/dsh-client-web@0.2.3-alpha.4
@deepseek-ai/dsh-cua-macos@0.2.3-alpha.4
@deepseek-ai/dsh-dingtalk@0.2.3-alpha.4
@deepseek-ai/dsh-environment-local@0.2.3-alpha.4
@deepseek-ai/dsh-experimental-browser-use-chrome-devtools-mcp@0.2.3-alpha.4
@deepseek-ai/dsh-experimental-browser-use-playwright-mcp@0.2.3-alpha.4
@deepseek-ai/dsh-experimental-browser-use-runtime@0.2.3-alpha.4
@deepseek-ai/dsh-experimental-browser-use-stagehand-native@0.2.3-alpha.4
@deepseek-ai/dsh-experimental-claude-code-mods@0.2.3-alpha.4
@deepseek-ai/dsh-experimental-client-ui-claude-code-mods@0.2.3-alpha.4
@deepseek-ai/dsh-experimental-computer-use-cua-driver-mcp@0.2.3-alpha.4
@deepseek-ai/dsh-experimental-computer-use-cua-driver-native@0.2.3-alpha.4
@deepseek-ai/dsh-experimental-subagent-oar@0.2.3-alpha.4
@deepseek-ai/dsh-experimental-tool-subagent-oar@0.2.3-alpha.4
@deepseek-ai/dsh-experimental-webworker-packer@0.2.3-alpha.4
@deepseek-ai/dsh-experimental-webworker-runtime@0.2.3-alpha.4
@deepseek-ai/dsh-feishu@0.2.3-alpha.4
@deepseek-ai/dsh-fs-ssh@0.2.3-alpha.4
@deepseek-ai/dsh-hook-protocol@0.2.3-alpha.4
@deepseek-ai/dsh-hooks-claude-code@0.2.3-alpha.4
@deepseek-ai/dsh-hooks-codex@0.2.3-alpha.4
@deepseek-ai/dsh-host-authentication-desktop@0.2.3-alpha.4
@deepseek-ai/dsh-im@0.2.3-alpha.4
@deepseek-ai/dsh-im-bundle@0.2.3-alpha.4
@deepseek-ai/dsh-im-connector@0.2.3-alpha.4
@deepseek-ai/dsh-im-connector-lark@0.2.3-alpha.4
@deepseek-ai/dsh-im-connector-qq@0.2.3-alpha.4
@deepseek-ai/dsh-im-session-commands@0.2.3-alpha.4
@deepseek-ai/dsh-im-telegram-store@0.2.3-alpha.4
@deepseek-ai/dsh-linear@0.2.3-alpha.4
@deepseek-ai/dsh-llm-mock@0.2.3-alpha.4
@deepseek-ai/dsh-llm-mock-server@0.2.3-alpha.4
@deepseek-ai/dsh-llm-replay@0.2.3-alpha.4
@deepseek-ai/dsh-loader-smoke@0.2.3-alpha.4
@deepseek-ai/dsh-lsp@0.2.3-alpha.4
@deepseek-ai/dsh-lsp-stdio@0.2.3-alpha.4
@deepseek-ai/dsh-notion@0.2.3-alpha.4
@deepseek-ai/dsh-remote-config@0.2.3-alpha.4
@deepseek-ai/dsh-remote-mock@0.2.3-alpha.4
@deepseek-ai/dsh-sandbox-ssh@0.2.3-alpha.4
@deepseek-ai/dsh-session-snapshot@0.2.3-alpha.4
@deepseek-ai/dsh-ssh@0.2.3-alpha.4
@deepseek-ai/dsh-ssh-helper-runtime@0.2.3-alpha.4
@deepseek-ai/dsh-storage-sqlite@0.2.3-alpha.4
@deepseek-ai/dsh-subagent-acp@0.2.3-alpha.4
@deepseek-ai/dsh-subagent-claude-code@0.2.3-alpha.4
@deepseek-ai/dsh-subagent-codex@0.2.3-alpha.4
@deepseek-ai/dsh-subagent-dsh-sdk@0.2.3-alpha.4
@deepseek-ai/dsh-subprocess-ssh@0.2.3-alpha.4
@deepseek-ai/dsh-tencent-docs@0.2.3-alpha.4
@deepseek-ai/dsh-tencent-meeting@0.2.3-alpha.4
@deepseek-ai/dsh-tool-lsp@0.2.3-alpha.4
@deepseek-ai/dsh-tool-session-list@0.2.3-alpha.4
@deepseek-ai/dsh-tool-testkit@0.2.3-alpha.4
@deepseek-ai/dsh-typert-generator@0.2.3-alpha.4
@deepseek-ai/dsh-util-file-drag@0.2.3-alpha.4
@deepseek-ai/dsh-webhook@0.2.3-alpha.4
@deepseek-ai/dsh-webhook-github@0.2.3-alpha.4
@deepseek-ai/dsh-wecom@0.2.3-alpha.4
@local/demo-mcp@1.0.0
@local/my-decoration@1.0.0
```

</details>

## 3. Profile plugin pins and exemptions

Only the `web` profile declares `@deepseek-ai` dependencies. `studio`,
`headless` and `acp` declare none.

| Profile | Package | Declared | Installed | Exemption on alpha.4 |
|---|---|---|---|---|
| `web` | `@deepseek-ai/dsh-subagent-codex` | `0.2.3-alpha.3` | `0.2.3-alpha.3` | **Yes** |
| `web` | `@deepseek-ai/dsh-subagent-claude-code` | `0.2.3-alpha.3` | `0.2.3-alpha.3` | **Yes** |
| `studio` / `headless` / `acp` | none | - | - | - |
| `.dsh-standalone` root | `@deepseek-ai/dsh` | `^0.2.3-alpha.3` | `0.2.3-alpha.3` | n/a (not the active host) |

Source: `home/profiles/web/package.json`, `pnpm-lock.yaml` importer entries,
and the symlinks in `home/profiles/web/node_modules/@deepseek-ai/`.

### Exemptions

`home/profiles/web/compatibility.json`:

```json
{
  "@deepseek-ai/dsh-subagent-codex@0.2.3-alpha.3": [
    "0.2.3-alpha.4"
  ],
  "@deepseek-ai/dsh-subagent-claude-code@0.2.3-alpha.3": [
    "0.2.3-alpha.4"
  ]
}
```

The file is an exact-version allowlist: each key is an exact
`package@version`, and each value lists the exact DSH runtime versions it may
run on. `dsh-app-boot` reads it before loading plugins and disables any
profile row whose manifest requirements do not match the runtime unless that
exact pair is listed. A bare version range or a different runtime version
does not match, so the exemptions must be renewed on every runtime bump.

### Why these two are exempted

- Both plugins are installed out-of-band into the profile; the SDK ships no
  copy of either (`dsh-subagent-codex` / `dsh-subagent-claude-code` are
  checkout-only in section 2).
- The installed `0.2.3-alpha.3` manifests declare exact peers on
  `@deepseek-ai/dsh-llm`, `dsh-session`, `dsh-subagent`, `dsh-subprocess`
  and `dsh-timeout` at `0.2.3-alpha.3`, plus `cordis ~4.2.0-alpha.2`.
- The checkout has `0.2.3-alpha.4` sources for both, but no alpha.4 build was
  installed into the profile. The accepted workaround is the exact-version
  exemption, which acknowledges the crash/data-loss risk for these two
  product subagent pipelines. The grant is scoped to
  `plugin@0.2.3-alpha.3` on runtime `0.2.3-alpha.4` only.

The `pnpm` install also gives each plugin a private alpha.3 peer closure under
`node_modules/.pnpm/` (for example its own `cordis@4.2.0-alpha.2`,
`dsh-llm@0.2.3-alpha.3`, `dsh-tool-subagent@0.2.3-alpha.3`).

### Observed boot behaviour

`/tmp/claude-1000/dsh7777.log` records both states:

- The earliest boots, before the exemptions were active, logged
  `dsh: skipping profile bundle "@deepseek-ai/dsh-subagent-codex"` and the
  same for `claude-code`, each ending with
  `Exact-version exemption: not active.`
- Later lines (boots started after `compatibility.json` was written at
  20:48:59; PIDs 92045 and 99176 started at 20:49 and 20:58) contain no
  further skipping lines. They do warn that the two exempted bundles resolve
  `@deepseek-ai/dsh-tool-subagent` to the alpha.3 copy in
  `.dsh-standalone/node_modules`, while `@deepseek-ai/dsh-base` already
  resolved it to `tools/dsh-sdk/node_modules` alpha.4, and that the alpha.4
  path is the one every row loads.
- The log has no timestamps and is shared by both web hosts, so a restart
  with a fresh log is the reliable way to confirm whether a pin is skipped.

## 4. Flags

- **No unexempted alpha.3 profile plugin.** The only `@deepseek-ai` boot rows
  at alpha.3 are the two exempted subagent bundles. No other profile declares
  alpha.3 dependencies, so nothing else would be skipped at boot.
- **Embedded runtime tree still at alpha.3.** `.dsh-standalone/node_modules`
  holds the full alpha.3 install (357 `@deepseek-ai/*` packages at
  `0.2.3-alpha.3`, plus vendored cordis/cosmokit/schemastery at
  `*-alpha.2`). It is not the active host, but it remains a resolution input
  for profile-installed plugins (see the boot warning), so it should not be
  assumed to be aligned or deleted casually.
- **Node engine mismatch for `studio`.** PID 128666 runs the alpha.4 SDK on
  Node v22.23.5; the checkout requires `^24.22.3 || >=26.13.1`. The web host
  (PID 99176) uses v24.22.3 and is within range.

## 5. Re-aligning when the checkout updates

Set `VERSION` to the new checkout version. Example: `0.2.3-alpha.5`.

```bash
VERSION=0.2.3-alpha.5

# 0. Confirm the checkout version.
cd /home/celos/deepseek-harness
node -p "require('./package.json').version"   # must print $VERSION

# 1. Reinstall the SDK host packages (use Node 24; engines are ^24.22.3 || >=26.13.1).
cd /home/celos/tools/dsh-sdk
npm install "@deepseek-ai/dsh@$VERSION" "@deepseek-ai/dsh-sdk-client@$VERSION"

# 2. Upgrade the two profile plugins if that version exists.
cd /home/celos/super-anything/.dsh-standalone/home/profiles/web
pnpm add "@deepseek-ai/dsh-subagent-codex@$VERSION" \
         "@deepseek-ai/dsh-subagent-claude-code@$VERSION"
```

If the two plugins stay at `0.2.3-alpha.3` (no newer build), renew the exact
exemptions instead. Either use the CLI (`dsh plugin allow-version --help`
shows the exact arguments) or append the runtime version to each array:

```bash
cd /home/celos/super-anything/.dsh-standalone/home/profiles/web
node -e '
const fs = require("fs");
const file = "compatibility.json";
const runtime = process.argv[1];
const grants = JSON.parse(fs.readFileSync(file, "utf8"));
for (const versions of Object.values(grants)) {
  if (!versions.includes(runtime)) versions.push(runtime);
}
fs.writeFileSync(file, JSON.stringify(grants, null, 2) + "\n");
' "$VERSION"
```

This is an explicit risk acceptance; only do it deliberately.

Optionally align the embedded tree (it is not the active host, and it feeds
plugin resolution):

```bash
cd /home/celos/super-anything/.dsh-standalone
npm install "@deepseek-ai/dsh@$VERSION"
```

Restart the web host and verify:

```bash
pkill -f 'dsh/lib/bin.js --profile web --port 7777' || true

cd /home/celos/super-anything/.dsh-standalone
HOME=$PWD/.home DSH_HOME=$PWD/home NODE_USE_SYSTEM_CA=1 \
  nohup /home/celos/.nvm/versions/node/v24.22.3/bin/node \
    /home/celos/tools/dsh-sdk/node_modules/@deepseek-ai/dsh/lib/bin.js \
    --profile web --port 7777 --host 192.168.1.100 \
    --public-url http://192.168.1.100:7777/ \
    --trusted-host 192.168.1.100 --no-open \
    >> /tmp/opencode/dsh-web.log 2>&1 &

sleep 8

node -p 'require("/home/celos/tools/dsh-sdk/node_modules/@deepseek-ai/dsh/package.json").version'
PID=$(pgrep -f 'dsh/lib/bin.js --profile web --port 7777' | head -1)
ps -o pid,lstart,cmd -p "$PID"
tr '\0' '\n' < "/proc/$PID/environ" | grep '^DSH_HOME='
grep -E 'skipping profile bundle|disabling profile plugin' /tmp/opencode/dsh-web.log \
  && echo "ACTION NEEDED: an alpha.3 plugin is being skipped" \
  || echo "no profile plugins skipped"
```

## 6. Audit script

Re-runnable comparison for section 2:

```js
// node audit-dsh-versions.mjs
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const SDK = "/home/celos/tools/dsh-sdk/node_modules/@deepseek-ai";
const CHECKOUT = "/home/celos/deepseek-harness/packages";

const sdk = {};
for (const d of readdirSync(SDK)) {
  const f = join(SDK, d, "package.json");
  if (existsSync(f)) {
    const j = JSON.parse(readFileSync(f));
    sdk[j.name] = j.version;
  }
}

const checkout = {};
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const p = join(dir, e.name);
    const f = join(p, "package.json");
    if (existsSync(f)) {
      try {
        const j = JSON.parse(readFileSync(f));
        if (j.name && j.version) checkout[j.name] = j.version;
      } catch {}
    }
    walk(p);
  }
})(CHECKOUT);

let same = 0, older = 0, newer = 0;
for (const [name, v] of Object.entries(sdk)) {
  const c = checkout[name];
  if (c === undefined) continue;
  if (v === c) same++;
  else if (v.localeCompare(c, undefined, { numeric: true }) < 0) {
    older++; console.log("OLDER", name, v, "<", c);
  } else {
    newer++; console.log("NEWER", name, v, ">", c);
  }
}
console.log({
  same, older, newer,
  sdkOnly: Object.keys(sdk).filter((n) => checkout[n] === undefined).length,
  checkoutOnly: Object.keys(checkout).filter((n) => sdk[n] === undefined).length,
});
```

Expected on the audited state: `{ same: 369, older: 0, newer: 0, sdkOnly: 13, checkoutOnly: 68 }`.
