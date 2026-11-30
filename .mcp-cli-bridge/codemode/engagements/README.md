# Engagements

Authorization records for outbound tool calls. The gateway is fail-closed: a tool
that targets anything outside this box is refused unless an active engagement
covers the target.

One JSON file per engagement:

```json
{
  "id": "client-x-2026",
  "approved_by": "celos",
  "purpose": "authorized assessment of client X",
  "created_at": "2026-11-30T00:00:00Z",
  "expires_at": "2026-12-31T00:00:00Z",
  "targets": ["10.20.0.0/16", "*.client-x.example"],
  "allow": { "targeted": true, "read": true }
}
```

- `targets`: exact host, `*.suffix`, IPv4 CIDR, or `*` (only with `"unrestricted": true`).
- `allow.targeted`: scanning/exploitation tools.
- `allow.read`: search/fetch tools without a specific target.
- Expired or malformed files are ignored (deny).
