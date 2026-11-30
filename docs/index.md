<p align="center"><img src="../brand/png/anything-mark-512.png" width="72" alt="Anything"></p>

# Anything

**The open-source capability layer for agents.**
650 tools · 16 apps · one call.

Anything puts a code-mode gateway in front of every capability an agent needs:
reverse engineering, Rust migration, clean-room rebuilds, web research, document
extraction, desktop control, binaries, and an autonomy loop. The agent writes a
short JavaScript call instead of carrying hundreds of tool schemas in its prompt.

## Why it exists

MCP made tools composable but expensive: every server is attached wholesale, and a
dozen servers mean hundreds of tools competing for context. Code mode flips it — one
`execute` tool, discovery by search, and only the code for the current step.

Anything adds the layer above: **curated apps with playbooks**. Each app ships a skill
that says when to use it, which tool to call first, the order of operations, and the
gates that must pass. The gateway routes; the playbook directs.

## What is in it

| area | what it is |
|---|---|
| 16 apps | rea, rea-android, craft-anything, rust-anything, webcrawl, api-anything, parse-anything, mcp-anything, CLI-Anything, alterego, binary-anything, autonomy-anything, superagent, skarn, binbridge, understand-anything |
| 650 tools | exposed through one gateway, discovered on demand |
| 17 skills | one `cap-*` per app plus `cap-routing` |
| autonomy | superagent tickets + the autonomy-anything goal queue |
| self-healing | generated configs, drift checks, health loop |

## Start here

1. [Quickstart](quickstart.md) — five minutes to a working call.
2. [Apps](apps/README.md) — every app with triggers and recipes.
3. [Use cases](use-cases.md) — eight scenarios with exact first calls.
4. [Architecture](architecture.md) — how the gateway, manifest and skills fit.
5. [Autonomy](autonomy.md) — the ticket loop and its safety gate.

## The tools come from 14 upstream repos

This repository is **separate from the projects it drives** (`~/anything-suite/`).
Their licenses stay theirs; this repo owns the gateway configuration, the three
in-house apps, the skills and the docs.

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
