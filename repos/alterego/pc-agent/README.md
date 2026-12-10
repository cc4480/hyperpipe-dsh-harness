# AlterEgo PC bridge

MCP server that gives an agent eyes and hands on a desktop: screenshots,
window control, files, clipboard, keyboard/mouse, audio, power, and a
Chrome DevTools Protocol browser driver. 109 MCP tools over Streamable HTTP,
bound to 127.0.0.1.

## Providers

The tool surface is split into groups (`read`, `write`, `files`, `pc`,
`browser`, `recon`, `support`, `tasks`, `misc`, `macros`) and each group is
implemented by a provider selected with `PC_BRIDGE_PROVIDER`:

| Provider | Status |
|---|---|
| `windows` | Original implementation (ctypes / win32 / PowerShell) |
| `mock` | In-memory test double, no side effects |
| `linux` | X11 + KDE Wayland via KWin scripting, Spectacle, klipper, psutil, ydotool |

### Linux notes

- Window enumeration/control uses a generated KWin script over DBus; results
  come back through the user journal (`print()`), addressed by QUuid.
- Screenshots use `spectacle` (Wayland) or ImageMagick `import` (X11).
- Keyboard/mouse injection needs uinput access:
  `sudo usermod -aG input $USER` (log out/in), then `systemctl --user enable --now ydotoold`.
- Honest gaps raise instead of faking: `uia_*` (Windows UIA), `mouse_scroll`
  (ydotool has no wheel), `idle_seconds` (KDE Wayland does not report logind
  IdleHint), `shell_pwsh` and supervisor tools.
- Hot reload is on by default: a watcher reloads changed provider modules
  into the running registry (~1.5s); control it with the `hot_reload` tool.

## Run

```sh
PC_BRIDGE_PROVIDER=linux python server.py
```

The bridge prints a pairing code on first start; pair once to get a session
token, then attach an MCP client to `http://127.0.0.1:8765/mcp`.

## Tests

```sh
python -m pytest tests/ -q
```

Most tests run under the mock provider. The transport batteries in
`test_transport_honesty.py` / `test_client_jobs.py` exercise the upstream
`bridge/op_call.py` client, which is not vendored here; they skip cleanly when
that sibling checkout is absent (and run for real when `repos/alterego/bridge/`
is present). Display-dependent Linux-provider checks skip unless a working
capture backend or KWin session is actually available.

`tests/test_linux_provider.py` covers the Linux provider: full definition
coverage, honest gaps, screenshots, window typing, and hot reload.
