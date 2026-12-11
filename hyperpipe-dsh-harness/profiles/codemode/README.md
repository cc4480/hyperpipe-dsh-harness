# dsh profile: codemode

A DeepSeek Harness (hyperpipe-dsh build) profile whose sessions see
exactly two tools — CodeMode `search` + `execute` from the Parrot Code
Mode gateway (MCP3 surface, `http://127.0.0.1:8091/mcp`), mounted through
dsh's MCP bridge gate (`@deepseek-ai/dsh-mcp-client`). Behind the gateway
is the full catalog: 5,333 native tools measured live on 2026-12-04
(`/status`: `catalogTools: 5333, nativeTools: 5333`), plus the AlterEgo
upstream tools when the Windows bridge is connected (`upstreamTools`
was 0 at wiring time).

All built-in tool providers from `@deepseek-ai/dsh-base` are disabled in
`cordis.patch.yml`; the session instructions (search-first discipline)
ride in the profile's persona prefix and in `AGENTS.md` next to this
file (loaded when sessions run with this directory as working dir).

## Verified runner + credential notes (2026-12-04)

- Verified runner: the packaged DeepAI Code CLI with
  `ELECTRON_RUN_AS_NODE=1`, `DSH_HOME=/home/celos/.dsh`, run from
  `~/.dsh/profiles/codemode`. The hyperpipe tsx CLI cannot boot
  profiles (damaged pnpm store) and the parrot-ai clone tsx CLI
  has a cordis export skew.
- `DEEPSEEK_API_KEY` must be exported (value: `refs.DEEPSEEK_API_KEY`
  in `~/.dsh/.credentials.yaml`): the packaged build reports
  MISSING_CREDENTIAL for the deepseek-official route otherwise.
- The Authorization header uses the mcp-client documented `!!js`
  form: a plain `${PARROT_MCP_TOKEN}` string is NOT expanded by
  this build and the gateway answers it 401 (measured).
- Token file: `~/.parrot-ai/run/gateway-token.txt` (the LIVE
  gateway's). `~/parrot-ai/run/gateway-token.txt` is stale.
- The gateway audit log records `execute` / `native_call` events
  only — it writes no `search` events; a search is proven by the
  stub text it returns (byte-identical to a direct /search call).

## Deploy

Copy this directory to the harness home's profiles folder:

```
cp -r profiles/codemode ~/.dsh/profiles/codemode
```

No `pnpm install` is needed: the two bundles (`dsh-base`, `dsh-headless`)
and the `dsh-mcp-client` plugin resolve from the harness installation
itself (same pattern as the shipped `headless` profile template).

## Run a one-shot session

```
export PARROT_MCP_TOKEN=$(cat ~/.parrot-ai/run/gateway-token.txt)
cd ~/.dsh/profiles/codemode
node --import tsx/esm /home/celos/hyperpipe-dsh/deepseek-harness/apps/cli/src/bin.ts codemode "<task>"
```

(Run node from the hyperpipe-dsh checkout, Node 24 via nvm — the same
runtime as the live :3080/:3082 services, which this does not disturb:
a headless run is a separate process and a new session.)

Gateway-side evidence of a turn lives in the gateway's hash-chained
audit log at `~/.parrot-ai/run/audit.log` (`execute` /
`native_call` events with seq numbers and SHA-256 chain hashes;
verify with `GET /audit/verify` on :8091).
