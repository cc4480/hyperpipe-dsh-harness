# @openuidev/browser-bundle integration

- Slot: `src/openui/browser-bundle/`
- Package: `@openuidev/browser-bundle` v0.2.4 (source: `/home/celos/openui-standalone/packages/browser-bundle`)
- Target app: `/home/celos/super-anything/ui` (Next.js 16 + React 19.3, `@openuidev/react-ui` 0.20.3 already installed)

## What the package is

A prebuilt **IIFE browser bundle** (no ESM/CJS module surface, no type declarations) that
inlines `@openuidev/react-lang`, `@openuidev/react-ui`, React and ReactDOM into two files:

| Export | File |
| --- | --- |
| `.` | `dist/openui-bundle.min.js` (~3.2 MB raw) |
| `./styles.css` | `dist/openui-styles.css` (~320 KB raw) |

It attaches exactly one global (a stable public contract, per its README):

```ts
window.__OpenUI = {
  React,              // react
  createRoot,         // react-dom/client
  Renderer,           // @openuidev/react-lang
  openuiChatLibrary,  // @openuidev/react-ui/genui-lib, a Library
};
```

Source entry (`src/entry.js`):

```js
import { Renderer } from "@openuidev/react-lang";
import { openuiChatLibrary } from "@openuidev/react-ui/genui-lib";
import React from "react";
import { createRoot } from "react-dom/client";

// Public surface consumed by CDN/iframe hosts. Treat this shape as a stable
// contract; changes here are breaking for downstream embedders.
window.__OpenUI = { React, createRoot, Renderer, openuiChatLibrary };
```

## Installation check

- `ui/node_modules/@openuidev/` contains: `cli`, `devtools`, `intelligent-ui-library`, `lang-core`, `observability`, `react-components`, `react-headless`, `react-lang`, `react-ui` — **no `browser-bundle`**.
- `browser-bundle` is not referenced in `ui/package.json` nor `ui/package-lock.json`.
- No installs are allowed in this wave, so no integration module importing the package can be written or typechecked here.

## BLOCKED: dependency not installed

```text
BLOCKED: dependency not installed (@openuidev/browser-bundle is not in ui/node_modules)
```

## Exact wiring plan (for whoever can install)

Because the bundle only exists as an IIFE that writes to `window`, it must never be
imported during SSR and it must not be mounted in the same document as the app's own
React tree (it carries its own React + ReactDOM copies → duplicate React). Use it only
in an iframe/standalone HTML context.

1. Install it (not done in this wave):

   ```bash
   npm install @openuidev/browser-bundle
   ```

2. Serve the bundle to a sandboxed iframe. Two equivalent options:

   **Option A — copy the dist files into `public/`** (simplest for iframe `srcdoc`):

   ```bash
   cp node_modules/@openuidev/browser-bundle/dist/openui-bundle.min.js public/openui/
   cp node_modules/@openuidev/browser-bundle/dist/openui-styles.css public/openui/
   ```

   **Option B — import the package client-side only** (the `.` export is the IIFE file;
   executing it defines `window.__OpenUI`). Needs a module declaration because the
   package ships no types (`package.json` `"typecheck": "(no types to check — IIFE bundle)"`):

   ```ts
   // src/openui/browser-bundle/global.d.ts
   declare global {
     interface Window {
       __OpenUI?: {
         React: typeof import("react");
         createRoot: typeof import("react-dom/client").createRoot;
         Renderer: import("@openuidev/react-lang").Renderer;
         openuiChatLibrary: import("@openuidev/react-ui/genui-lib").openuiChatLibrary;
       };
     }
   }
   export {};
   ```

   ```tsx
   "use client";
   // src/openui/browser-bundle/useBrowserBundle.ts
   import { useEffect, useState } from "react";

   export function useBrowserBundle() {
     const [ready, setReady] = useState(false);
     useEffect(() => {
       if (window.__OpenUI) { setReady(true); return; }
       void import("@openuidev/browser-bundle").then(() => setReady(true));
       return () => {};
     }, []);
     return ready;
   }
   ```

   ```tsx
   "use client";
   // mounting snippet
   import { useEffect, useRef } from "react";

   export function OpenUIBundlePreview({ response }: { response: string }) {
     const ref = useRef<HTMLDivElement>(null);
     useEffect(() => {
       const host = ref.current;
       if (!host) return;
       const script = document.createElement("script");
       script.src = "/openui/openui-bundle.min.js"; // Option A
       script.onload = () => {
         const { React, createRoot, Renderer, openuiChatLibrary } = window.__OpenUI!;
         createRoot(host).render(
           React.createElement(Renderer, { response, library: openuiChatLibrary }),
         );
       };
       document.head.appendChild(script);
       return () => { script.remove(); };
     }, [response]);
     return <div ref={ref} />;
   }
   ```

3. Inside the iframe HTML, the intended usage is exactly the README's:

   ```html
   <link rel="stylesheet" href="/openui/openui-styles.css" />
   <div id="root"></div>
   <script src="/openui/openui-bundle.min.js"></script>
   <script>
     const { React, createRoot, Renderer, openuiChatLibrary } = window.__OpenUI;
     createRoot(document.getElementById("root")).render(
       React.createElement(Renderer, { response, library: openuiChatLibrary }),
     );
   </script>
   ```

## Version / compatibility notes

- This bundle (0.2.4) inlines react-lang **1.0** and react-ui **0.18** per its README; the app uses react-lang **1.3.0** and react-ui **0.20.3**. Rendering inside the bundle will not match the app's native renderer exactly.
- For in-app rendering, keep using the app's installed `@openuidev/react-lang` / `@openuidev/react-ui` directly; the bundle is only for iframe/CDN/no-build embeds (e.g. a sandboxed preview panel or Open WebUI-style HTML injection).

## Status

- **Status: BLOCKED** — dependency not installed; no installs allowed in this wave.
- **Files:** this `INTEGRATION.md` only (no code module was created because the package cannot be imported).
- **What the app needs to do to mount it:** install `@openuidev/browser-bundle`, expose `dist/openui-bundle.min.js` + `dist/openui-styles.css` (public/ or client-only dynamic import), and render it inside an iframe (never in the main React tree, to avoid duplicate React).

## Summary (3 lines)

1. `@openuidev/browser-bundle` is a prebuilt IIFE bundle exposing `window.__OpenUI = { React, createRoot, Renderer, openuiChatLibrary }` for iframe/CDN/no-build embedding.
2. It is not installed in the app (`ui/node_modules/@openuidev` has no `browser-bundle`; absent from package.json/lock), and this wave forbids installs, so no importable integration module could be written or typechecked.
3. Once installed, wire it as a client-only script + stylesheet inside a sandboxed iframe; do not mount it in the app's React tree because it inlines its own React/ReactDOM.
