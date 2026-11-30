# Chat & document style

Rules for agent replies and docs so they stream smoothly and look professional.

## Streaming

| rule | why |
|---|---|
| Answer in the first 2–3 lines | the reader gets the point before the stream finishes |
| A heading every ~10 lines, or a horizontal rule | gives the eye an anchor in a growing reply |
| Tables at most 4 columns, cells under ~40 chars | wide tables reflow badly while streaming |
| Short code fences (≤ 20 lines), no nested fences | long blocks stall the render and hide the next section |
| One idea per paragraph | avoids walls of text that jump as they settle |
| Progressive disclosure: summary → detail → reference | nobody scrolls past what they asked for |

## Voice

- Direct, technical, sentence case headings.
- Identifiers in `monospace`; file paths as links.
- No filler ("Great question", "As an AI"). No exclamation marks.
- Numbers stated with their period or scope (e.g. "642 tools, 15 apps").
- Say what is unknown or blocked; never pad a gap.

## Brand

- Mark: six-spoke wildcard (`brand/anything-mark.svg`), Signal `#3DF5A3` on Ink `#0B0F14`.
- Wordmark lowercase: **anything**.
- Tagline: *One call. Every capability.*
- Powered by DSH badge: last line of a document or section, linked, never restyled.

## Bad reply → good reply

Bad: a 6-column table in the first line, then a paragraph of caveats.

Good:

```
One line: what changed.
Two lines: why it matters.

## Detail
| 3 columns | short | cells |

Then: caveats, links, badge.
```
