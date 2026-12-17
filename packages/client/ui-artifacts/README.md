---
description: "Durable artifacts for the Web GUI: every file a turn creates or changes is copied into a persistent store, and an Artifacts sidebar page lists the saved copies with a way to open each one; for users and maintainers of the artifacts experience."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-artifacts

English | [中文](README.zh.md)

## Summary

This package saves artifacts: when a turn ends and the Host announces the files it changed, the node half copies each listed file into a durable store directory with a JSONL index, outliving the Session and the Host process. The browser half adds an Artifacts page to the right Sidebar that lists the saved copies newest first and opens each one. Changed-file cards and reviews stay with [ui-deliverables](../ui-deliverables/README.md); this package owns only the durable copies and their page.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

---

<a id="use-this-package"></a>
## Use this package

Mount this plugin alongside `workspace-changes`; every announced turn then saves its files. The store root is the `root` config field (an `artifacts` directory under the Host working directory when unset), and `maxFileBytes` caps one saved file at 25 MB by default. The sidebar guide gains an Artifacts entry; the page it opens lists each saved copy with its source path, turn, size, and date, and a row opens the copy in a new browser tab. A file whose content already stands in the index is not copied again; a changed file saves as a new record.

<a id="understand-the-implementation"></a>
## Understand the implementation

The node half listens for `workspace/changes` Session events, resolves each summary through the `workspaceChanges` service, and copies the listed files that still exist into `<root>/<day>/<session>/<name>`, appending one record per save to `<root>/index.jsonl`. It serves two authenticated routes inside Connection's fence: `GET /api/artifacts.list` returns the records newest first, and `GET /api/artifacts.file?id=…` returns one copy's bytes. The browser half registers the `artifacts` page type and its body; the body reads the list route through a fetch-once store and reloads on demand.

<a id="further-exploration"></a>
## Further Exploration

- [ui-deliverables](../ui-deliverables/README.md) — the per-turn changed-files card and delivery cards this page complements.
- [workspace-changes](../../deliverables/workspace-changes/README.md) — the Host plugin whose turn summaries drive the saves.

<a id="model-experience"></a>
## Model Experience

### Saved artifact copies

#### What the model sees

The model sees nothing new. This package registers no tool, prompt section, or session event; files the model creates or changes through its ordinary tools are copied by the Host after the turn ends, triggered by the `workspace/changes` event that `workspace-changes` already logs, and the model receives no artifact handle, list, or confirmation.

#### Token effect

No token cost: no tool definition, prompt text, or result text is added to any request.

#### KV Cache effect

No effect: the package appends no prompt text, tool definition, or session message, so the request prefix is unchanged.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- **Deleted files are not saved** — a file a turn deletes no longer exists when the turn's summary lands, so nothing is copied for it.
- **Oversized files are skipped** — a file over `maxFileBytes` (25 MB by default) is not copied and leaves a Host log warning.
- **The page has no delete or rename** — the store directory is managed on disk, not from the Artifacts page.
- **Same-named files share a directory** — copies keep the file's basename, so two same-named files from one Session and day land in one directory with a hash suffix on the later one.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
