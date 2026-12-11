// Standalone renderer bundle entry — OpenUI-in-dsh, Phase 2 (Svelte 112).
//
// Renders OpenUI Lang programs with Carlos's own Svelte component library
// (src/lib/library.ts, 112 components) via @openuidev/svelte-lang's
// <Renderer>, exactly as the :5173 app does in
// src/routes/AssistantMessage.svelte. The Renderer creates its own parser
// internally from library.toJSONSchema(); this entry ALSO exposes a
// standalone parser (lang-core createParser) so hosts/tests can parse
// without mounting.
//
// Contract (window.__OpenUI):
//   mount(containerEl, programText) -> { unmount() }
//   unmount(containerEl)
//   library   — the Svelte library object (toJSONSchema() / toSpec())
//   parser    — lang-core parser built from library.toJSONSchema()
//   parse(text) — parser.parse(text)
//   Renderer  — the svelte-lang Renderer component (for Svelte hosts)
//   checkProgram — server-side checker from src/lib/server/check.ts
//                  (pure TS; autofix.ts is NOT included — it needs an
//                  OpenAI client + $env, i.e. a redesign, not a bundle)
// Actions are no-ops, matching the Phase 1 fence (onAction: () => {}).

import { mount as svelteMount, unmount as svelteUnmount } from "svelte";
import { Renderer, createParser } from "@openuidev/svelte-lang";
import { library } from "./library";
import { checkProgram } from "./server/check";
import "./bundle-styles.css";

export { library, Renderer, checkProgram };

export const parser = createParser(library.toJSONSchema());

export function parse(programText: string) {
	return parser.parse(programText);
}

const active = new Map<Element, { unmount(): void }>();

export function mountOpenUI(
	containerEl: Element,
	programText: string,
): { unmount(): void } {
	if (!(containerEl instanceof Element)) {
		throw new TypeError("mount(containerEl, programText): containerEl must be an Element");
	}
	if (typeof programText !== "string") {
		throw new TypeError("mount(containerEl, programText): programText must be a string");
	}
	// Re-mounting into the same container replaces the previous render.
	active.get(containerEl)?.unmount();
	// The :5173 app enables dark mode with class="dark" on <html>
	// (src/app.html). The dsh host page has no such class, so the fence
	// container carries it instead — the components' dark: variants
	// (dark:bg-zinc-900 etc.) only apply under a .dark ancestor.
	containerEl.classList.add("dark", "openui-root");
	containerEl.setAttribute("data-oui-root", "");
	const app = svelteMount(Renderer, {
		target: containerEl,
		props: {
			response: programText,
			library,
			isStreaming: false,
			onAction: () => {},
		},
	});
	const handle = {
		unmount() {
			svelteUnmount(app);
			active.delete(containerEl);
		},
	};
	active.set(containerEl, handle);
	return handle;
}

export function unmountOpenUI(containerEl: Element): void {
	active.get(containerEl)?.unmount();
}

// Aliases matching the fence contract names exactly.
export const mount = mountOpenUI;
export const unmount = unmountOpenUI;

export const __OpenUI = {
	mount: mountOpenUI,
	unmount: unmountOpenUI,
	library,
	parser,
	parse,
	Renderer,
	checkProgram,
};

if (typeof window !== "undefined") {
	(window as unknown as { __OpenUI: typeof __OpenUI }).__OpenUI = __OpenUI;
}
