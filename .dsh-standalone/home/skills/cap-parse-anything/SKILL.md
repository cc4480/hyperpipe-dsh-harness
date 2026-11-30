---
name: cap-parse-anything
description: 'Trigger: "parse anything", "extract text from this pdf", "read this document". Extract text or JSON from PDF, DOCX, PPTX, XLSX, HTML, or images deterministically. Skip when: Web pages (webcrawl), code files (read_file), or scanned documents that need an OCR engine not installed.'
---

# parse-anything — documents

Extract text or JSON from PDF, DOCX, PPTX, XLSX, HTML, or images deterministically.

## Order of operations

1. `parse_document` — pass the path; add format=json when you need structure
2. use the returned content/JSON directly; no second pass is needed

## Start here

| tool | what it does |
|---|---|
| `parse_document` | Extract text or JSON from a document (pdf, docx, pptx, html, md, image). |

## Gates

- The venv is bounded to the lite engine; OCR backends may be absent.
- For web pages use webcrawl, not this.

## Rules

- Do not use this app when: Web pages (webcrawl), code files (read_file), or scanned documents that need an OCR engine not installed.
- One CLI wrapper. The venv is bounded to the lite engine; OCR backends are optional and may be absent.
- Returns extracted content or full JSON depending on the format flag.

## Wiring

- upstream `cli-bridge` — 1 tools, 1 unique names
- docs: `/home/celos/anything-suite/parse-anything/README.md`
- discover: `codemode.search("parse-anything")` -> `describe` -> `execute`
