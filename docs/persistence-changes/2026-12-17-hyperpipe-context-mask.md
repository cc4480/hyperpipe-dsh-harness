---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-12-17-hyperpipe-context-mask

English | [中文](2026-12-17-hyperpipe-context-mask.zh.md)

## Summary

Adds the durable `hyperpipe/context-mask` event that records one epoch-boundary observation-masking decision.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-12-17-hyperpipe-context-mask
baseline: false
changes:
  - root: "event:hyperpipe/context-mask"
    previous: null
    after: "eca938b2db1071def24e8938d8b71e0df3cde0104e7cec18fcf7eaf2a72e3486"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

A new root in the same Session format version. Existing logs contain no such event and stay valid intact. Readers that predate the event do not recognize the event type; their standard unknown-event handling preserves it opaquely and refuses unsupported required events before mutation, so no silent truncation occurs. New readers derive the same masked requests from the event as the writer did, because the payload carries the epoch, boundary turn, keepRecent horizon, and the masked node handles and sequences.

<a id="verification"></a>
## Verification

pnpm exec vitest run packages/context/hyperpipe-context: 5 files, 19 tests passed; the epoch-masking spec asserts the recorded event payload and the replay projection.

<a id="dev-note"></a>
## Dev Note

None.
