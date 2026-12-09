import { svelte } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// Standalone renderer bundle for the OpenUI-in-dsh plugin (Phase 2).
// Built from the Svelte 112-component library in this app
// (src/lib/library.ts) + @openuidev/svelte-lang Renderer + lang-core parser.
//
// Output is a single self-contained IIFE (window.__OpenUI) + one CSS file.
// Run via: bash build-openui-bundle.sh   (records sha256 + copies into the
// harness tree at apps/web/public/openui/ with the stock filenames).
export default defineConfig({
	plugins: [tailwindcss(), svelte()],
	// ECharts/zrender read process.env.NODE_ENV at module load (283 hits
	// in the first build) and plain browsers have no `process` — the
	// unreplaced reference threw at load and window.__OpenUI never got
	// assigned. The :5173 SvelteKit build defines this away; a standalone
	// vite lib build must do the same explicitly. A second reference
	// (echarts' CI-vendor detection, `const r = process.env`) needs the
	// bare `process.env` defined too; esbuild applies the longer
	// `process.env.NODE_ENV` key first, so both defines coexist.
	define: {
		"process.env.NODE_ENV": JSON.stringify("production"),
		"process.env": "{}",
	},
	build: {
		outDir: "dist-openui-bundle",
		emptyOutDir: true,
		minify: "esbuild",
		sourcemap: false,
		target: "es2022",
		// Single CSS file alongside the JS (cssCodeSplit off is the lib
		// default; stated explicitly so a vite upgrade cannot split it).
		cssCodeSplit: false,
		lib: {
			entry: "src/lib/bundle-entry.ts",
			name: "__OpenUI",
			formats: ["iife"],
			fileName: () => "openui-bundle.min.js",
		},
		rollupOptions: {
			// Nothing external: the bundle must run from a static file
			// served by the dsh web app with no other assets.
			external: [],
		},
	},
});
