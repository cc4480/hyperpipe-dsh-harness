# Remote access to the Anything UI

dsh binds the loopback address only (`--host` refuses wildcards), so other devices on the
LAN or tailnet cannot reach it directly. This snapshot is the setup that makes the same UI
reachable from a phone over Tailscale by default, with a session that survives
restarts and reboots. LAN-wide plaintext exposure is opt-in (see below).

## Layout

- `bin/dsh-remote-addresses` - prints the LAN address, then the Tailscale address if the tailnet is up.
- `bin/dsh-lan-bridge` - TCP proxy on 7777 forwarding to `127.0.0.1:7777`, keeping Host and
  Origin so the app's trusted-host fence judges the real authority. **By default
  (`TAILSCALE_ONLY` on) it binds the Tailscale interface addresses only
  (`tailscale0`, 100.64.0.0/10) and skips plain-LAN IPv4 addresses.** Set
  `LAN_BRIDGE_ALL_INTERFACES=1` (or `TAILSCALE_ONLY=0`) to restore the old behaviour of
  also binding the LAN address; the bridge logs a loud warning in that mode. A 30 s watcher
  restarts the UI when the address set changes (DHCP lease, tailnet up/down) and exits so
  systemd rebinds on the new addresses.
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

Either the harness credential or the app-gate session is a signed cookie. TTLs:

- **App-gate session cookie: 30 days by default** (`APP_SESSION_DAYS` env overrides;
  set it in the `start-standalone`/app-gate environment. Was 1 year.)
- **Pairing tokens (one-use): 10 minutes** (`PAIR_TOKEN_TTL_MS` in
  `ui/src/lib/app-remote-access.ts`; already short, unchanged). Harness pairing
  requests and QR login tickets: 5 / 2 minutes respectively (harness-side, unchanged).
- The harness-side long-lived cookie (`cookieMaxAgeDays: 365` in the
  `remote-connection` / `authentication-token` patches) is owned by the harness
  patches, not refreshed here; shorten it there if a 30-day device session is
  wanted end-to-end (tracked separately).

## Transport security

- **Prefer Tailscale Serve HTTPS**: `tailscale serve https://127.0.0.1:7777` (or the
  equivalent funnel-free serve config) terminates TLS on the tailnet name, so the
  app-gate/harness cookies and `?token=` links are never sent in cleartext on the
  LAN. The raw bridge cannot add TLS; it only narrows *who* can connect.
- **Tokens in URLs**: launch/pairing links still carry the token in the URL
  (`?token=...` for the harness UI, `/pair/<token>` path for the app gate).
  Fragments (`#token=`) are never sent to the server or written to server logs,
  but the harness web client does not read a fragment token today, and the
  app-gate refusal page has no script to redeem one - so query/path delivery
  is kept to avoid breaking pairing. Treat any such link as a credential:
  do not paste it into shared logs or chats, and use it promptly (pairing
  links expire in 10 minutes and are single-use). Query tokens keep working
  in all cases.
- LAN fallback is opt-in only: `LAN_BRIDGE_ALL_INTERFACES=1` binds the LAN
  address over plaintext HTTP with a loud warning. Use only on a trusted LAN.

## Notes

- The UI's advertised address is fixed at start; the bridge watcher owns restarting it when
  addresses move.
- Mobile browsers freeze background tabs and Android may park the VPN, which drops the
  WebSocket. The client reconnects on its own (0.5 s to 10 s backoff); keep Tailscale on
  always-on VPN, or use the LAN address at home.
