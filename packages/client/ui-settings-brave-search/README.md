---
description: "Brave Search's settings page on the dsh web client's Plugins page: the API key credential of the web-search-brave namespace."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-settings-brave-search

English | [中文](README.zh.md)

## Summary

Open **Plugins** in the sidebar and select **Brave Search** in the Official group to set the API key Brave Search uses. The key is stored through the credentials domain under the reference the `web-search-brave` namespace's `apiKeyEnv` names (`BRAVE_API_KEY` by default), never in a configuration file. The page exists while the Host serves the `web-search-brave` namespace.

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

The **Brave Search** card in the Official group opens the page. **API key** starts blank and reports only whether a key is configured; typing stages a draft, and **Save** writes it through the credentials domain and re-reads whether the Host holds it. A blank draft keeps the stored key. A key the deployment sources from the process environment is not writable here, and the control disables. The hint under the field names the credential reference, and the line below it says where to get a key.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The Host half is an empty `apply`, present only so the package holds a Loader row the client module system serves the browser half for. The browser half binds the `web-search-brave` namespace through `ctx.configForms.get`, keeps the staged form in `BraveSearchCardController` over the shared `SettingsFormModel` of `ui-primitives` with one write-only secret field, and registers `BraveSearchCard` into the Plugins page's `plugins.item` slot through `ctx.configForms.whileServed`. The key draft belongs to the reference it was typed for and is dropped when that reference changes; a save writes it under that reference. The page's copy lives in this package's `settings.braveSearch` dictionary.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

- [ui-plugin-manager](../ui-plugin-manager/README.md) — the Plugins page and the `plugins.item` slot the page registers into.
- [ui-settings](../ui-settings/README.md) — the settings scope and the served-namespace watch the page rides.
- [ui-primitives](../ui-primitives/README.md) — the settings form model and the secret field the page renders.
- [ui-settings-web-search](../ui-settings-web-search/README.md) — the legacy key mechanism this page mirrors.

-----

<a id="model-experience"></a>
## Model Experience

None, as the package is a browser-side settings surface that registers no model surface.

#### KV Cache effect

None; this package neither assembles nor sends a provider request.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- **One credential, no section fields** — the page writes only the API key; the provider's other settings stay YAML-only.
- **Rides another plugin's namespace** — the card appears only while a Host plugin serves `web-search-brave`; this package registers no namespace of its own.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
