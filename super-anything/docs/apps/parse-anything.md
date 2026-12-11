<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# parse-anything

**documents** · 1 tools (1 unique) · skill `cap-parse-anything`

**Trigger:** "parse anything", "extract text from this pdf", "read this document"

Extract text or JSON from PDF, DOCX, PPTX, XLSX, HTML, or images deterministically.

> Not for: Web pages (webcrawl), code files (read_file), or scanned documents that need an OCR engine not installed.

## Start here

| tool | what it does |
|---|---|
| `parse_document` | Extract text or JSON from a document (pdf, docx, pptx, html, md, image). |

## Rules

- One CLI wrapper. The venv is bounded to the lite engine; OCR backends are optional and may be absent.
- Returns extracted content or full JSON depending on the format flag.

## Gates

- The venv is bounded to the lite engine; OCR backends may be absent.
- For web pages use webcrawl, not this.

## Wiring

- server prefix: `parse-anything.`
- docs: `/home/celos/anything-suite/parse-anything/README.md`
- discover: `codemode.search("parse-anything")` then `describe` then `execute`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
