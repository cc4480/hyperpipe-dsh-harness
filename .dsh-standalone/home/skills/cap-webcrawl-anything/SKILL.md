---
name: cap-webcrawl-anything
description: 'Trigger: "webcrawl", "search the web", "read this page", "crawl this site". Search the web, read pages, map a site, crawl, extract and rerank results for an agent. Skip when: A site already exposes a known API (api-anything), or the input is a local document (parse-anything).'
---

# webcrawl-anything — web-research

Search the web, read pages, map a site, crawl, extract and rerank results for an agent.

## Order of operations

1. `web_search` — find candidates
2. `web_read` — read the top results
3. `web_map` — map the site when you need structure
4. `web_crawl` — bounded crawl, only when map+read are not enough
5. `web_extract` — pull structured fields
6. `web_rerank` — rank results against the question
7. `web_parse` — async; poll web_parse_status

## Start here

| tool | what it does |
|---|---|
| `web_search` | Search the web without an API key (DuckDuckGo/Bing scraping,
optional self-hosted SearXNG) |
| `web_read` | Fetch one URL and return the full page as markdown by default |
| `web_map` | List the URLs on a website (sitemap, robots and links) |
| `web_crawl` | Read several pages starting from a URL and return each as markdown |
| `web_extract` | Pull structured JSON from one URL |

## Gates

- Prefer web_read over web_crawl.
- Keep crawls inside the requested scope.

## Rules

- Do not use this app when: A site already exposes a known API (api-anything), or the input is a local document (parse-anything).
- 10 tools; searx_search in cli-bridge is a local fallback when the upstream search key is absent.
- web_parse is async: poll web_parse_status.

## Wiring

- upstream `webcrawl` — 10 tools, 9 unique names
- docs: `/home/celos/anything-suite/webcrawl-anything/README.md`
- discover: `codemode.search("webcrawl-anything")` -> `describe` -> `execute`
