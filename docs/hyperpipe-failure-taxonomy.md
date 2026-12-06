# HyperPipe failure taxonomy

English | [中文](hyperpipe-failure-taxonomy.zh.md)

Every refusal the HyperPipe-MCP3 v0.3 sidecar ([services/hyperpipe-mcp3](../services/hyperpipe-mcp3/)) reports starts with a stable code token, `[E_<NAME>] <detail>`. Hosts switch on the bracketed token; the detail is diagnostic and may change between releases. This page owns the code set, the class that decides recovery, and the sidecar path that produces each code. The gates that exercise these paths are [scripts/hyperpipe_gates.py](../scripts/hyperpipe_gates.py).

## Wire contract

- A code is ASCII, uppercase, and bracket-wrapped at the start of the message: `[E_NOOP_LOOP] 3 consecutive identical no-op edits blocked.`
- The bracketed token is the machine contract. Everything after it carries context for an operator, never for a parser.
- An unlisted code is fatal to the turn: the host stops and reports it instead of retrying blind. The unknown-tool refusal sets that direction for tool names.
- A pause is not a failure. `E_PAUSED_APPROVAL` means the execution is resumable at a recorded sequence number; discarding it instead of resuming converts a pause into repeated model work.

## Classes and recovery

| Class | Side effects possible | Host action |
| --- | --- | --- |
| Refusal | no: the input is rejected before any write | correct the input or re-read state, then retry once when the code says state moved |
| Abort | yes: earlier calls in the execution may have landed | stop, run the compensating rollback for the execution, then let the watchdog decide |
| Pause | no: the gated call has not run | surface the approval request and resume at the recorded sequence |
| Warning | no | continue and record the weaker guarantee in the audit trail |

## Codes

| Code | Class | Emitted | Source | Trigger | Recovery |
| --- | --- | --- | --- | --- | --- |
| `E_STALE_ANCHOR` | Refusal | yes | [hashline.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/hashline.py) | an anchor line hash no longer matches, or the range falls outside the file | re-read through `search_hashline` and retry with fresh anchors; a second failure is a loop, not a retry |
| `E_INVALID_PATCH` | Refusal | yes | [hashline.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/hashline.py) | a replacement line carries a diff or hashline prefix, or the anchor is not `LINE#HASH` | rebuild the payload as literal code; never resend it unchanged |
| `E_NOOP_LOOP` | Abort | yes | [hashline.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/hashline.py) | the third consecutive edit leaves the file byte-identical | stop the turn, roll the execution back, hand the failure to the watchdog |
| `E_FILE_CHANGED` | Refusal | yes | [hashline.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/hashline.py) | bytes on disk changed between anchor validation and the atomic rename | re-read the file and re-derive anchors before writing again |
| `E_TIMEOUT` | Abort | no | [sandbox_os.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/sandbox_os.py) | the worker exceeded `timeout_sec` (60 s by default) | kill the worker, roll the execution back, wake the watchdog |
| `E_WORKER_CRASH` | Abort | no | [sandbox_os.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/sandbox_os.py) | the worker exited or closed the NDJSON channel before `done` | attach the captured stderr, retry once on a fresh worker, otherwise roll back |
| `E_CONFINEMENT_FALLBACK` | Warning | no | [sandbox_os.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/sandbox_os.py) | `bwrap` is unavailable, so the executor runs as `subprocess_isolated` | continue, record the weaker mode, never present the run as network-confined |
| `E_TTL_EXPIRED` | Refusal | no | [bridge.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/bridge.py) | a catalog entry is older than its `ttlMs` | re-sync `tools/list`, refresh the entry, retry once |
| `E_HANDLE_UNRESOLVED` | Refusal | no | [bridge.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/bridge.py) | a `handle_id` is unknown or was evicted | fatal for the turn; re-fetch the oversized result through its owning tool |
| `E_PAUSED_APPROVAL` | Pause | no | [bridge.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/bridge.py) | a mutating tool was called without approval | surface the SEP-2322 request and resume at the recorded sequence |
| `E_UNKNOWN_TOOL` | Refusal | no | [bridge.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/bridge.py) | the tool name is absent from the registry | fail closed; never fall back to a shell |
| `E_CONFINEMENT_VIOLATION` | Refusal | no | [sandbox_os.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/sandbox_os.py) | a script contains an import or a dunder attribute | strip the construct and re-lint before a new execution |
| `E_REPLAY_MISMATCH` | Abort | no | [replay.py](../services/hyperpipe-mcp3/hyperpipe_mcp3/replay.py) | a replayed call differs from the logged kind or name at that sequence | abort the replay; never execute the divergent call live |

The Emitted column separates what ships from what this taxonomy defines: `yes` rows already begin their message with the token, while `no` rows reach the host as the same failure carried by `RuntimeError`, `PermissionError`, `KeyError`, or `asyncio.TimeoutError` without the token. Adding the token does not change when a failure is raised, only how a host recognises it.

## Retry budget

- Retry once after re-deriving state: `E_STALE_ANCHOR`, `E_FILE_CHANGED`, `E_TTL_EXPIRED`, `E_WORKER_CRASH`.
- Never retry the same payload: `E_INVALID_PATCH`, `E_CONFINEMENT_VIOLATION`, `E_UNKNOWN_TOOL`, `E_NOOP_LOOP`.
- Always roll back before a new attempt: `E_TIMEOUT`, `E_NOOP_LOOP`, `E_REPLAY_MISMATCH`, and a second `E_WORKER_CRASH`.
- Resume instead of retrying: `E_PAUSED_APPROVAL`.

## Where the codes are checked

[scripts/hyperpipe_gates.py](../scripts/hyperpipe_gates.py) measures the dispatch, rollback, and exact-once numbers these paths exist to protect; the sidecar suite `test_full_harness_v03.py` asserts the pause/resume and atomic-rollback behavior itself. [.github/workflows/hyperpipe-gates.yml](../.github/workflows/hyperpipe-gates.yml) runs both on every pull request and fails on a non-zero exit.
