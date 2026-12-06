# Remote access to the Anything UI

dsh binds the loopback address only (`--host` refuses wildcards), so other devices on the
LAN or tailnet cannot reach it directly. This snapshot is the setup that makes the same UI
reachable from a phone over the LAN and over Tailscale, with a session that survives
restarts and reboots.

## Layout

- `bin/dsh-remote-addresses` - prints the LAN address, then the Tailscale address if the tailnet is up.
- `bin/dsh-lan-bridge` - TCP proxy binding every reachable address on 7777 and forwarding to
  `127.0.0.1:7777`, keeping Host and Origin so the app's trusted-host fence judges the real
  authority. A 30 s watcher restarts the UI when the address set changes (DHCP lease, tailnet
  up/down) and exits so systemd rebinds on the new addresses.
- `bin/dsh-web-serve` - starts the UI profile on loopback with `--public-url` and one
  `--trusted-host` per address, so the panel advertises a reachable URL instead of `127.0.0.1`.
- `bin/anything-link` - prints the live sign-in URL for the running instance (it reads the
  token from the current MainPID, so it cannot hand out a stale one).
- `bin/dsh-deepai-relay`, `bin/dsh-deepai-token-refresh` - loopback model transport for the
  ported DeepAI catalog; `bin/deepai-show`, `bin/*-app-pin-check` - inspection helpers.
- `systemd/` - user units plus the `dsh-web.service.d` drop-in that swaps in `dsh-web-serve`;
  `autostart/anything-stack.desktop` brings the stack up at login without opening a browser.

## Sign-in

Cookies are per-host, so each origin needs one sign-in. Three equivalent ways in:

1. `?token=...` launch link from the panel's Copy link or `anything-link`.
2. **Device pairing** - open the bare address on the phone, tap Request to pair, compare the
   code in Settings -> Remote connection, approve. The request lives 5 minutes; the phone polls
   every 2 s and receives its credential from the poll.
3. QR login ticket (`remoteConnection/create`), also 5 minutes.

Either credential is a signed cookie with `Max-Age` of one year (`cookieMaxAgeDays: 365` in
the `remote-connection` and `authentication-token` patches), so a device signs in once.

## Notes

- The UI's advertised address is fixed at start; the bridge watcher owns restarting it when
  addresses move.
- Mobile browsers freeze background tabs and Android may park the VPN, which drops the
  WebSocket. The client reconnects on its own (0.5 s to 10 s backoff); keep Tailscale on
  always-on VPN, or use the LAN address at home.
