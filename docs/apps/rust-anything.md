<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# rust-anything

**rust-migration** · 25 tools (25 unique) · skill `cap-rust-anything`

**Trigger:** "rust anything", "port this to rust", "migrate this to rust", "rust-ify"

Port a JavaScript/TypeScript codebase to Rust with replay-verified behaviour: analyse, bridge, record, build, diff, bench.

> Not for: Greenfield Rust, or any task that is not a port; for reading Rust code use normal file tools.

## Start here

| tool | what it does |
|---|---|
| `analyze` | Map a repository (TypeScript/JavaScript, Python, C, Go, Ruby, Java, Kotlin, PHP, C#, PowerShell or Swift): units, port order (waves), risks with file:line, brid |
| `bridge` | Scaffold a Rust crate for one unit: napi-rs or wasm-bindgen bindings in src/lib.rs, stubs to port in src/port.rs, UTF-16 helpers when the unit uses string offse |
| `diff` | Replay cases.jsonl against the built Rust module and list mismatches |
| `build` | Build the crate: the napi-rs .node, wasm-bindgen output, Python extension or shared library |
| `report` | Write `<crate>/report/REPORT.md` and `card.svg` for a pull request or README: the unit, recorded cases matched (diff), speedup call included (bench), fallback r |

## Recipes

### Port one unit end to end

1. `rules` — read the port rules first
1. `analyze` the repo, pick a unit from the ranked plan
1. `bridge` the unit to scaffold the crate and stubs
1. implement src/port.rs
1. `record` edge cases, `build`, then `diff` until zero mismatches
1. `bench` for speedup, `gate` for fmt/clippy/tests
1. `enable` the unit, then `report`

## Rules

- 25 MCP tools plus 5 CLI wrappers over the same engine; the wrappers are redundant with the MCP tools.
- dsh-rust-anything (22 tools) is a different, pinned packaging and is not installed.
- Read the repository's port rules before writing any port.

## Gates

- Never enable a unit before diff reports zero mismatches.
- gate must pass before enable.
- Commit rust/audit.jsonl and RULES.md with the port.

## Wiring

- server prefix: `rust-anything.`
- docs: `/home/celos/anything-suite/rust-anything/README.md`
- discover: `codemode.search("rust-anything")` then `describe` then `execute`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
