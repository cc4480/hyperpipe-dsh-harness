---
name: cap-rust-anything
description: 'Trigger: "rust anything", "port this to rust", "migrate this to rust", "rust-ify". Port a JavaScript/TypeScript codebase to Rust with replay-verified behaviour: analyse, bridge, record, build, diff, bench. Skip when: Greenfield Rust, or any task that is not a port; for reading Rust code use normal file tools.'
---

# rust-anything — rust-migration

Port a JavaScript/TypeScript codebase to Rust with replay-verified behaviour: analyse, bridge, record, build, diff, bench.

## Order of operations

1. `rules` — read rust/RULES.md before writing any port code
2. `analyze` — map the repo and pick a unit from the ranked plan
3. `bridge` — scaffold the crate and stubs for that unit
4. implement the unit in src/port.rs (this is the actual coding step)
5. `record` — capture edge-case cases.jsonl from the original
6. `build` — compile the crate
7. `diff` — replay the cases; fix mismatches until zero
8. `bench` — optional: measure speedup against the original
9. `gate` — fmt, clippy -D warnings, cargo test, unsafe rules
10. `enable` — switch the original over to the Rust unit
11. `report` — write REPORT.md + card.svg
12. repeat per unit; for a whole CLI/server app use app_record -> app_front_door -> app_wire -> app_replay -> app_lift

## Start here

| tool | what it does |
|---|---|
| `analyze` | Map a repository (TypeScript/JavaScript, Python, C, Go, Ruby, Java, Kotlin, PHP, C#, PowerShell or Swift): units, port order (waves), risks with file:line, brid |
| `bridge` | Scaffold a Rust crate for one unit: napi-rs or wasm-bindgen bindings in src/lib.rs, stubs to port in src/port.rs, UTF-16 helpers when the unit uses string offse |
| `diff` | Replay cases.jsonl against the built Rust module and list mismatches |
| `build` | Build the crate: the napi-rs .node, wasm-bindgen output, Python extension or shared library |
| `report` | Write `<crate>/report/REPORT.md` and `card.svg` for a pull request or README: the unit, recorded cases matched (diff), speedup call included (bench), fallback r |

## Gates

- Never enable a unit before diff reports zero mismatches.
- gate must pass before enable.
- Commit rust/audit.jsonl and RULES.md with the port.

## Rules

- Do not use this app when: Greenfield Rust, or any task that is not a port; for reading Rust code use normal file tools.
- 25 MCP tools plus 5 CLI wrappers over the same engine; the wrappers are redundant with the MCP tools.
- dsh-rust-anything (22 tools) is a different, pinned packaging and is not installed.
- Read the repository's port rules before writing any port.

## Wiring

- upstream `rust-anything` — 25 tools, 25 unique names
- docs: `/home/celos/anything-suite/rust-anything/README.md`
- discover: `codemode.search("rust-anything")` -> `describe` -> `execute`
