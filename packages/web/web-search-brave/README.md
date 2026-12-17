---
description: "The Brave Search provider for ctx.web: how deployments mount independent web search through the Brave Search API with a stored Brave API key resolved per search."
kind: "package-reference"
---

# @deepseek-ai/dsh-web-search-brave

English | [中文](README.zh.md)

## Summary

With `dsh-web-search-brave`, the harness searches the web through the Brave Search API, an independent index, using a stored Brave API key (`BRAVE_API_KEY` by default) or a literal `apiKey`. Choose it when a deployment wants search independent of its model provider and holds a Brave key; a free tier suits light use. Each search is one direct API request without an auxiliary model turn. It is not ready for a model request without a credential, so `dsh-tool-web` withholds `web_search` from that request; a call that still arrives fails with a structured error.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

Mount the provider in a composition that already loads the web service; it registers as the `brave-search` search provider, so `ctx.web.search()` resolves it automatically when it is the only usable search backend — or pin it with `searchProvider: brave-search` ([provider selection](../web/README.md#provider-selection)). Unlike the DeepSeek backends, it needs no model route or account: one search is one direct Brave Search API request.

### When to choose it

Choose this backend when a deployment wants web search independent of its model provider and holds a Brave Search API key — the free tier suits light use. Each search is one GET without an auxiliary model turn, so latency and cost are the API request alone. Avoid it when no Brave key is available: the DeepSeek backends reuse conversation credentials instead.

### Minimal configuration

Load the web service and the provider; the key resolves from `ctx.credentials` when that service is mounted, otherwise from the launching environment. The search endpoint defaults to `https://api.search.brave.com/res/v1`, with `/web/search` appended. The `dsh` launcher accepts environment values from the launching environment or `$DSH_HOME/.env`, never from a project `.env` ([app-boot](../../boot/app-boot/README.md)).

```yaml
- name: '@deepseek-ai/dsh-web'
- name: '@deepseek-ai/dsh-web-search-brave'
  config:
    apiKeyEnv: BRAVE_API_KEY
```

| Field | Default | Meaning |
|---|---|---|
| `apiKey` | omitted | Literal Brave API key; prefer `apiKeyEnv` so no secret enters configuration. A non-empty literal wins over `apiKeyEnv` |
| `apiKeyEnv` | `BRAVE_API_KEY` | Credential reference resolved for each search through `ctx.credentials`, or from the launching environment when that service is absent. A search that finds no key fails as `WEB_PROVIDER_CREDENTIAL_MISSING`; a name outside the credential grammar makes the provider unavailable |
| `baseURL` | `https://api.search.brave.com/res/v1` | Brave Search API endpoint base; `/web/search` is appended and a trailing slash is stripped. An unparseable value, or one embedding credentials, makes the provider unavailable |

The generated [configuration catalog](../../../docs/config-catalog.md#deepseek-aidsh-web-search-brave) lists every accepted field. Each search captures options from the live Config references.

<a id="authentication"></a>
### Authentication

A search sends the literal `apiKey` when one is configured, and otherwise resolves the `apiKeyEnv` reference once per search through [`ctx.credentials`](../../credentials/credentials/README.md) — the web settings store writes it — or from the launching environment when no credentials service is mounted. The key travels only as the `X-Subscription-Token` header, is never logged, and never follows a redirect: HTTP redirects are refused before the `Location` target is contacted. Resolving per call means a key stored or rotated in the web settings reaches the next search without a restart.

The provider's `ready()` answers whether the next search has a credential, on any model route: a non-empty literal key, or `ctx.credentials.describe` reporting the `apiKeyEnv` reference configured (without that service, the launching environment must carry it). A failed credential-store read answers false. While this provider is the selected search provider, [`dsh-tool-web`](../tool-web/README.md#search-readiness) withholds `web_search` and its prompt guidance from each request for which it answers false. Only presence is checked: a wrong key counts as ready and fails each call. An HTTP 401 or 403 fails as `WEB_PROVIDER_CREDENTIAL_MISSING` with guidance to replace the stored key.

### What a search returns

`content` is always omitted: the Brave Search API returns no answer text this provider trusts. `sources[]` comes from `web.results[]` — `url` and `title` directly, `snippet` from `description`, `summary` from `extra_snippets` joined with newlines, and `publishedAt` from `page_age`; items without a usable URL are skipped. The request asks for `count = min(maxResults ?? 10, 20)`, and the service enforces the final `maxResults` bound by truncating and flagging.

### Failures and recovery

Failures throw `WebError` with a machine-routable code: a missing or Brave-rejected credential is `WEB_PROVIDER_CREDENTIAL_MISSING`, caller cancellation — including a credential read it interrupts — is `WEB_ABORTED`, and provider or transport failures, including HTTP 429 and an unprocessable response body, are `WEB_PROVIDER_ERROR`. Every failure after dispatch names the resolved search endpoint. If the endpoint is unintended, the message tells the conversation model to guide the user to Plugins > Built-in plugin settings > Web search and fetch, select Brave Search under Search, and save its Base URL. When that page is unavailable, it names `web-search-brave.baseURL` as the deployment configuration alternative. The model must not choose or change the endpoint. The model-facing `web_search` tool surfaces this text under its own error wrapper.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

This section explains the design decisions behind the provider; the observable behavior is fully covered in [Use this package](#use-this-package).

### Design philosophy

The provider is built on two commitments:

- **One direct retrieval request.** Each search is one GET to the Brave Search API; no auxiliary model turn is spent, and results come only from the structured `web.results` array, never from scraped prose.
- **A stored key, resolved per search.** The provider adds no secret of its own: a literal `apiKey` wins, and otherwise the `apiKeyEnv` reference resolves through the credentials seam once per search. A mounted credentials service is authoritative; without one the key is read from the launching environment. The key is never logged, and redirects are refused so the key header cannot leak to a `Location` target.

### Source map

| File | Role |
|---|---|
| [`src/index.ts`](src/index.ts) | Config schema, per-search option capture, and registration lifetime |
| [`src/provider.ts`](src/provider.ts) | The `BraveSearchProvider`: key resolution, GET dispatch, response mapping, error and cancellation handling |

### Request flow

Each search captures the current Config values into provider options — endpoint, literal key, key reference — then resolves the credential (the literal key, or the reference through `ctx.credentials` / the launching environment) under the caller's cancellation signal, and dispatches one GET with `X-Subscription-Token`. The response's `web.results[]` become `sources[]`; the service enforces the requested source bound on the way back. Readiness captures the same options but reads no key value: it asks `ctx.credentials.describe()` (or the launching environment) whether the reference is configured. A literal key always counts as configured.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

Read these pages when the package-level contract is not enough. They move from the shared vocabulary to the service, the model-facing tools, and the design rationale.

- [Web subsystem](../../../docs/subsystems/web.md) — the exhaustive search request/result vocabulary and error codes.
- [Web package map](../README.md) — the web package family and each role.
- [dsh-web](../web/README.md) — the web service this provider registers into.
- [dsh-tool-web](../tool-web/README.md) — the model-facing `web_search` tool that renders this provider's sources.
- [Generated configuration catalog](../../../docs/config-catalog.md#deepseek-aidsh-web-search-brave) — every accepted config field and its source declaration.
- [Web capability seam decision](../../../.agents/notes/implemented/architecture/2026-06-24-web-capability-seam.md) — why search and fetch share one provider-selection service.
- [Search readiness decision](../../../.agents/notes/implemented/architecture/2026-09-27-web-search-offered-by-provider-readiness.md) — why this provider reports readiness while `dsh-tool-web` withholds `web_search`.

-----

<a id="model-experience"></a>
## Model Experience

### Conversation tool result, indirectly

#### What the model sees

Through `dsh-tool-web`, the conversation model sees URLs, titles, snippets, newline-joined `extra_snippets` summaries, and dates from Brave's `web.results`; no provider answer text is returned. This provider's exact failures include the actionable missing-credential message naming `BRAVE_API_KEY`, `Brave Search credential resolution failed: <error>`, and `Brave Search aborted`. An HTTP 401 or 403 appends an instruction to guide the user to replace the stored Brave API key. Other request, HTTP, and response-body failures append the resolved endpoint and the conditional configuration instruction described above. The consumer owns the error wrapper.

#### Token effect

Zero direct conversation tokens from registration. Result tokens scale with returned sources, snippets, and summaries; `count` caps requested results at 20, then the service enforces the requested source bound.

#### KV Cache effect

Append-only; newly visible content follows the reusable request prefix and does not invalidate existing KV-cache entries.

### Conversation tool list, indirectly

#### What the model sees

While this provider is selected, a conversation request for which it is not ready carries neither the `web_search` schema nor its prompt guidance; [`dsh-tool-web`](../tool-web/README.md#search-readiness) owns that effect.

#### Token effect

Withholding removes the `web_search` schema and its prompt guidance from the request.

#### KV Cache effect

A returning or removed `web_search` changes the declared tools as [`dsh-tool-web`](../tool-web/README.md#search-readiness) describes.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>


These limits define when the provider is incomplete or costly. They are current package constraints.

- **Provider selection cannot see a missing key** — the synchronous availability check cannot query an asynchronous credential store, so `ctx.web` still selects a keyless provider and a direct search fails with `WEB_PROVIDER_CREDENTIAL_MISSING`; the asynchronous `ready()` affects only which model requests are offered `web_search`.
- **Readiness checks presence, not validity** — a wrong key counts as ready, so `web_search` stays offered and each call fails with a structured error.
- **No request pacing** — unlike [dsh-web-deepseek-api](../web-deepseek-api/README.md), this provider does not pace its requests; Brave's free tier allows one request per second, and an HTTP 429 fails the call.
- **`count` is capped at 20** — a larger `maxResults` is enforced only post-hoc by service truncation, so over-returned sources still cost tokens.
- **`snippet` and `summary` depend on the response** — an endpoint that returns no `description` or `extra_snippets` yields sources without them.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

`tests/brave.spec.ts` covers response mapping, availability and readiness, search calls (including redirect refusal and missing-key errors), and plugin registration; `tests/settings.spec.ts` covers the web settings section. The model experience and limits above remain the authority when editing behavior.

</details>
