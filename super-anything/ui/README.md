# Anything — OpenUI Studio

OpenUI generative interface for **Super-Anything** (`cc4480/super-anything`), built with **OpenUI** (`thesysdev/openui`).

| Platform | How it runs | Status |
|---|---|---|
| Windows | Electron desktop app (NSIS installer + portable `.exe`) | ready to build |
| Linux | Electron desktop app (AppImage + `.deb`) | ready to build |
| Any browser | `npm run dev` / `npm run start` | works |
| iOS | React Native (Expo) client that pairs with a Windows/Linux desktop | planned |

## What it connects

- **OpenUI Generative UI** (`@openuidev/react-ui`, `@openuidev/react-lang`, `@openuidev/intelligent-ui-library`): streams OpenUI Lang into tables, charts, forms and the custom Super-Anything components (`CapabilityCard`, `ToolExecutionCard`, `AutonomyStatusPanel`, `SuperagentTicketCard`).
- **Code-mode gateway** (`.mcp-cli-bridge/codemode/core.mjs`): `codemode_search`, `codemode_describe`, `codemode_execute`, `codemode_status`, `codemode_refresh` and `load_capability_skill` give the agent the 650 tools across 16 apps.
- **Autonomy-Anything & Superagent** (`repos/autonomy-anything`): `/api/autonomy` and `/api/status` drive the status pill, the Command Deck and `AutonomyStatusPanel`.

## Configure the model

```sh
cp .env.example .env.local
# set OPENAI_API_KEY (and optionally OPENAI_BASE_URL / OPENAI_MODEL)
```

The desktop app reads the same `ui/.env.local` from your super-anything checkout. It is never copied into the installer.

## Run in a browser (development)

```sh
npm install
npm run dev          # http://localhost:3456
```

## Desktop app (Windows and Linux)

```sh
npm install

# Try the desktop shell against the dev server
npm run dev
npm run desktop:dev        # in a second terminal

# Build the production server and run it inside Electron
npm run desktop:prepare
npm run desktop:start

# Installers, written to ui/release/
npm run dist:win     # run on Windows: NSIS installer + portable .exe
npm run dist:linux   # run on Linux: AppImage + .deb
```

How the desktop app works:

- Electron runs the Next.js standalone server with its own bundled Node, so users don't need Node installed.
- The server listens only on `127.0.0.1` and on a free port chosen at startup, so there is no login and no clash with other local services (such as `anythingmcp` on `3100`).
- On first launch it looks for the super-anything checkout (the `SUPER_ANYTHING_ROOT` env var, then the folder above `ui/`). If it can't find one, it asks you to pick the folder and remembers your choice.
- The tools themselves still run from your checkout. Each upstream in `.mcp-cli-bridge/codemode/upstreams.json` can list the `platforms` it supports, and the gateway skips the ones that don't support the current OS.

> Build each installer on its own OS. Building the Windows NSIS installer on Linux needs Wine.

## Deploy (server)

Requirements: Node 22 (Node 24 also fine), Linux/macOS/Windows.

```sh
cd ui
cp .env.example .env.local   # fill in keys; see the file for every variable
npm ci
npm run build
npm start                    # prepares the standalone bundle, serves on 0.0.0.0:3456
```

- **Data dir**: threads and settings are stored in `STUDIO_DATA_DIR` (default `ui/.data`). Point it at persistent storage and back it up.
- **Harness (default agent backend)**: install the dsh SDK client to `~/tools/dsh-sdk` (or set `STUDIO_DSH_SDK_PATH` to its `lib/index.js`), then copy the profile and install its deps:
  ```sh
  cp -r ui/harness-profile ~/.dsh/profiles/studio
  cd ~/.dsh/profiles/studio && pnpm install
  ```
  Provide the DeepSeek key via `DEEPSEEK_API_KEY` or enter it in the harness UI (stored under `DSH_HOME`, default `~/.dsh`). Set `STUDIO_AGENT_BACKEND=langgraph` plus `OPENAI_*` to skip the harness.
- **Network**: `PORT` (default 3456) and `HOSTNAME` (default `0.0.0.0`) control the listener. Plain http over the LAN works (`http://<host-ip>:3456`); open the port in the firewall. There is no login, so only expose it on a trusted network or put a reverse proxy with auth/TLS in front. Set `HOSTNAME=127.0.0.1` for local-only.
- The super-anything checkout (`SUPER_ANYTHING_ROOT`, default `ui/..`) must be present on the host, since the tools run from it.

## iOS (planned)

iOS doesn't allow apps to start other processes, so the 650 tools can't run on the phone. The iOS app will be a React Native (Expo) client, based on OpenUI's React Native example, that pairs with a Windows/Linux desktop running this app:

1. The desktop opts in to network access and shows a pairing code or QR code containing a pairing token.
2. The phone connects over the local network or a tunnel and sends that token with every request.
3. The desktop keeps running the agent and tools; the phone renders the same OpenUI components.

Desktop use stays login-free; the pairing token is only for remote devices.
