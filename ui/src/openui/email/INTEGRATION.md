# @openuidev/react-email → `src/openui/email/`

Verdict: **APPLICABLE** to this React 19 / Next app in principle, but **BLOCKED: dependency not installed** (no installs allowed in this wave).

## Package facts

Source: `/home/celos/openui-standalone/packages/react-email` (built `dist/` present).

| | |
| :--- | :--- |
| Name / version | `@openuidev/react-email` 0.4.0 |
| Format | ESM + CJS (`dist/index.mjs`, `dist/index.cjs`), types `dist/index.d.mts` |
| Public exports | `emailLibrary` (`Required<Library<never>>`), `emailPromptOptions` (`PromptOptions`) |
| Contents | 44 email building blocks (`EmailTemplate`, `EmailSection`, `EmailColumns`, `EmailButton`, `EmailProductCard`, …) defined with `defineComponent` and rendered with `@react-email/components` |
| Runtime dependency | `@react-email/components` `^0.0.41` |
| Peer deps | `@openuidev/react-lang >=1.0.0 <2.0.0`, `react`, `react-dom`, `zod` |
| Optional for HTML export | `@react-email/render` (not a dependency; README-only suggestion) |

The library is a normal React component library for `@openuidev/react-lang`: it plugs into `<Renderer library={emailLibrary} />` or a `componentLibrary` prop. That is exactly the pattern this app already uses (`@openuidev/react-ui` `AgentInterface` + `library` from `src/lib/library.ts`).

## Installation check (`/home/celos/super-anything/ui`)

| Dependency | Status |
| :--- | :--- |
| `@openuidev/react-email` | ❌ NOT in `node_modules`, NOT in `ui/package.json` |
| `@react-email/components` (its runtime dep) | ❌ NOT installed |
| `@react-email/render` (optional HTML export) | ❌ NOT installed |
| `react` / `react-dom` | ✅ 19.3.1 (peer satisfied) |
| `zod` | ✅ 4.6.7 (peer satisfied; dist imports `zod/v4`) |
| `@openuidev/react-lang` | ✅ 1.3.0 (peer satisfied) |

The standalone monorepo itself resolves `@react-email/components@0.0.41`, so the source package is healthy; only the target app lacks the packages.

## Exact wiring plan (for when installs are allowed)

1. In `/home/celos/super-anything/ui`:

   ```bash
   npm install @openuidev/react-email @react-email/components
   # optional, only for exporting email-safe HTML:
   npm install @react-email/render
   ```

   No peer upgrades are needed.

2. Create `src/openui/email/index.ts`:

   ```ts
   // src/openui/email/index.ts
   "use client";

   import { emailLibrary, emailPromptOptions } from "@openuidev/react-email";
   import type { Library, PromptOptions } from "@openuidev/react-lang";

   export { emailLibrary, emailPromptOptions };

   /** Library instance to hand to <Renderer library={...} /> or AgentInterface's componentLibrary. */
   export const emailComponentLibrary: Required<Library<never>> = emailLibrary;

   /** System prompt for a model that should emit email layouts. */
   export const buildEmailSystemPrompt = (options: PromptOptions = emailPromptOptions): string =>
     emailLibrary.prompt(options);
   ```

3. Create `src/openui/email/EmailPreview.tsx` (mount surface):

   ```tsx
   // src/openui/email/EmailPreview.tsx
   "use client";

   import { Renderer } from "@openuidev/react-lang";
   import { emailLibrary } from "@openuidev/react-email";

   export function EmailPreview({
     response,
     isStreaming = false,
   }: {
     response: string | null;
     isStreaming?: boolean;
   }) {
     return <Renderer response={response} library={emailLibrary} isStreaming={isStreaming} />;
   }
   ```

4. Mount it in a dedicated email preview surface (panel/tab), **not** as a replacement for the app-wide `library` in `src/lib/library.ts`. `emailLibrary` is a closed library (`root: "EmailTemplate"`, components not individually exported), so its components cannot be merged into the app's main `createLibrary` call through public exports. Keep two renderers: the chat library for normal UI, `emailLibrary` for email generation/preview.

5. Optional HTML export (with `@react-email/render` installed):

   ```tsx
   import { render } from "@react-email/render";
   const html = await render(<EmailPreview response={llmResponse} />, { pretty: true });
   ```

## Files

- `src/openui/email/INTEGRATION.md` (this file) — no `.ts`/`.tsx` module was written, because `tsconfig.json` includes `**/*.ts(x)` and an import of a missing package would break the whole app's typecheck.

## What the app needs to do to mount it

1. Install `@openuidev/react-email` + `@react-email/components` (and optionally `@react-email/render`).
2. Add the `index.ts` re-export module and `EmailPreview.tsx` shown above.
3. Render `<EmailPreview response={...} />` in an email preview panel and use `buildEmailSystemPrompt()` when asking the model for email layouts.
4. Do not merge `emailLibrary` into the main chat library; mount it as a separate renderer.

## Summary

- `@openuidev/react-email@0.4.0` is a React/OpenUI Lang library that fits this app's stack (React 19.3.1, react-lang 1.3.0, zod 4.6.7 all satisfy its peers).
- It cannot be integrated now because neither it nor its runtime dependency `@react-email/components` is installed in `ui/node_modules`, and this wave forbids installs.
- Once installed, it mounts as a separate `<Renderer library={emailLibrary} />` surface with `emailLibrary.prompt(emailPromptOptions)` as the generation prompt.

**Status: BLOCKED** — dependency not installed (`@openuidev/react-email`, `@react-email/components`).
