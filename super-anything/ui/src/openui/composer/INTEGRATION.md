# Composer slot — AgentInterface.Composer

**Package:** `@openuidev/react-ui` 0.20.3 (installed in `ui/node_modules`)
**Slot:** `src/openui/composer/` → `AgentInterface.Composer`
**Verdict:** APPLICABLE · DONE

## What the installed component actually supports

Evidence: `node_modules/@openuidev/react-ui/dist/index.d.mts` (region
`src/components/AgentInterface/Composer.d.ts`) and the package source
`packages/react-ui/src/components/AgentInterface/Composer.tsx`.

`AgentInterface.Composer` is a direct-child slot of `<AgentInterface>` and accepts:

| Prop            | Type                                                        | Notes                                                    |
| --------------- | ----------------------------------------------------------- | -------------------------------------------------------- |
| `className`     | `string`                                                    | Extra class on the slot wrapper.                          |
| `placeholder`   | `string`                                                    | Textarea placeholder.                                    |
| `starters`      | `ConversationStarterProps[]`                                | Shown above the input while the chat is empty.            |
| `starterVariant`| `"short" \| "long" \| "card"`                                | Layout of the starter chips.                             |
| `children`      | `ReactNode`                                                 | **Mode C** — replaces the whole composer area.            |

**Attachments / actions are not first-class slots in 0.20.3.** The built-in
composer input renders only a textarea and a send/stop button
(`components/Composer.tsx`), and `useComposerState` holds just a text string.
The supported extension point is Mode C: pass `children` and own the inside.

Note: the package-level `ComposerProps` export is the *OpenUIChat* custom
composer adapter contract (`onSend/onCancel/isRunning/isLoadingMessages`), not
this slot's props. This module derives the slot props with
`ComponentProps<typeof AgentInterface.Composer>` instead.

## What `index.tsx` provides

Official slot:

- `Composer` — the exact `AgentInterface.Composer` reference (slot matching is by reference).
- `ComposerProps`, `ComposerStarter`, `ComposerStarterVariant`, `ComposerContentPart` types.
- `createComposer(props)` → the slot element.

Mode C customization (attachments + actions):

- `ComposerWithSlots` — a custom composer wired to the chat store with
  `useThread` (`processMessage`, `cancelMessage`, `isRunning`, `isLoadingMessages`):
  - **attachments**: file picker (configurable `accept`, `multiple`, `max`,
    `maxSizeBytes`, `buttonLabel`), pending-attachment chips with remove, files
    converted to AG-UI `InputContent` parts (`image/audio/video/document/binary`,
    base64 `data` sources). `false` hides the picker.
  - **actions**: `ComposerAction[]` extra action-bar buttons (`id`, `label`,
    `icon`, `disabled`, `onClick`) rendered next to send/stop.
  - **starters**: re-implements the chips Mode C disables (`short`/`long`/`card`),
    click sends the prompt like the built-in composer.
  - `header`, `initialValue`, `className`, `placeholder`, and an `onSend`
    interception hook (return `false` to handle the message yourself).
- `ComposerAttachment`, `ComposerAttachmentsConfig`, `ComposerAction`,
  `ComposerWithSlotsProps` types; `fileToAttachment` and `buildComposerMessage`
  helpers; `createComposerWithSlots(props)` → the complete slot element.

## How the app mounts it

The Composer slot must be a direct child of `<AgentInterface>` (see
`src/app/page.tsx`); never wrap it in a memo/HOC or slot detection falls back
to the default composer.

Official slot (no custom UI):

```tsx
import { createComposer } from "@/openui/composer";

<AgentInterface llm={llm} ...>
  {createComposer({ placeholder: "Ask Anything…", starters: STARTERS, starterVariant: "card" })}
</AgentInterface>
```

Mode C with attachments and actions:

```tsx
import { ComposerWithSlots } from "@/openui/composer";
import { Mic } from "lucide-react";

<AgentInterface llm={llm} ...>
  <AgentInterface.Composer>
    <ComposerWithSlots
      attachments={{ accept: "image/*,.pdf,.txt", max: 4 }}
      actions={[{ id: "voice", label: "Voice input", icon: <Mic size={15} />, onClick: startDictation }]}
      starters={STARTERS}
    />
  </AgentInterface.Composer>
</AgentInterface>
```

Caveats:

- Mode C disables the composer's automatic starter rendering; pass `starters`
  to `ComposerWithSlots` (or render your own in `header`) to keep them.
- Attachments are sent as AG-UI `InputContent[]` in the user message and the
  thread's `UserMessageContent` renders them (inline media / file chips). The
  `/api/chat` model must accept multimodal content parts for the model to see
  them — that is a backend capability, not a UI one.
- `ComposerWithSlots` must render inside the `<AgentInterface>` provider tree.

## Status

- **Status:** DONE
- **Files:** `src/openui/composer/index.tsx`, `src/openui/composer/INTEGRATION.md`
- **Typecheck:** `npx tsc --noEmit` passes.
- **App needs to do:** render `<AgentInterface.Composer>` (or
  `createComposer(...)` / `createComposerWithSlots(...)`) as a direct child of
  `<AgentInterface>` in `src/app/page.tsx`; no other file changes required.

## 3-line summary

1. `AgentInterface.Composer` 0.20.3 exposes only `className`, `placeholder`, `starters`, `starterVariant` and a Mode C `children` escape hatch — no attachments/actions props.
2. `src/openui/composer/index.tsx` re-exports the official slot with typed props and adds `ComposerWithSlots`, a typed Mode C composer with attachment picker and action bar wired to the chat store.
3. Mount it as a direct child of `<AgentInterface>`; Mode C is the only supported route for attachments/actions in this version.
