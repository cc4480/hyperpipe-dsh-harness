<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# webcrawl-anything

**web-research** · 10 tools (9 unique) · skill `cap-webcrawl-anything`

**Trigger:** "webcrawl", "search the web", "read this page", "crawl this site"

Search the web, read pages, map a site, crawl, extract and rerank results for an agent.

> Not for: A site already exposes a known API (api-anything), or the input is a local document (parse-anything).

## Start here

| tool | what it does |
|---|---|
| `web_search` | Search the web without an API key (DuckDuckGo/Bing scraping,
optional self-hosted SearXNG) |
| `web_read` | Fetch one URL and return the full page as markdown by default |
| `web_map` | List the URLs on a website (sitemap, robots and links) |
| `web_crawl` | Read several pages starting from a URL and return each as markdown |
| `web_extract` | Pull structured JSON from one URL |

## Recipes

### Answer a research question

1. `web_search` for candidates
1. `web_read` the best three
1. `web_map` if you need site structure
1. `web_extract` for structured fields, `web_rerank` against the question
1. `web_crawl` only when read+map are not enough

## Rules

- 10 tools; searx_search in cli-bridge is a local fallback when the upstream search key is absent.
- web_parse is async: poll web_parse_status.

## Gates

- Prefer web_read over web_crawl.
- Keep crawls inside the requested scope.

## Wiring

- server prefix: `webcrawl-anything.`
- docs: `/home/celos/anything-suite/webcrawl-anything/README.md`
- discover: `codemode.search("webcrawl-anything")` then `describe` then `execute`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
