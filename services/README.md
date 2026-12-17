# services

English | [中文](README.zh.md)

Python services consumed by DSH plugins, each with its own version pin, install check and README. They are dependencies of packages, not packages themselves: `packages/*` may read them and launch them over a process boundary, never import them into the JavaScript graph.

| service | version | consumed by | boundary |
| --- | --- | --- | --- |
| [`hyperpipe-mcp3`](./hyperpipe-mcp3/README.md) | 0.3.0 | [`packages/hyperpipe/sandbox`](../packages/hyperpipe/sandbox/README.md) | vendored verbatim from HyperPipe-MCP3 v0.3; launched as `python3 -I -u hyperpipe_worker.py` over NDJSON |

## Rules

1. **Vendor, do not fork.** A service's Python is copied from its upstream project and pinned by version plus per-file SHA-256 in `upstream-manifest.json`. Behaviour changes go upstream, then get re-vendored.
2. **Prove the boundary.** Every service ships a `scripts/verify_vendored.py` that checks the pin and the hashes, and an install/run entrypoint that reports its paths for a host plugin to consume.
3. **Speak a wire protocol.** Host plugins talk to a service through a documented, line-oriented protocol on stdin/stdout — never through a Python import, a socket the sandbox can reach, or a shared mutable file.

## Checking this tree

```bash
services/hyperpipe-mcp3/scripts/install.sh --check      # version, hashes, worker smoke test
services/hyperpipe-mcp3/scripts/install.sh --print-paths # HYPERPIPE_PYTHON / _WORKER / _SIDECAR_ROOT
```
