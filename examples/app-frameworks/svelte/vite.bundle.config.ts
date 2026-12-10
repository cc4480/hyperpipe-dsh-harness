import { svelte } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";

// Audit U4: the pinned @openuidev/lang-core ships a telemetry chunk with a
// hardcoded PostHog key/host. Its gates read process.env (defined to {} below),
// so it never fires in a browser — but the dormant code still ships. Replace
// the chunk with stubs that keep its export aliases: every gate false, every
// endpoint empty, so rollup drops the capture/fetch code entirely. The stub
// only touches telemetry helpers (project identity feeds getProjectHash, which
// is node-only); parser/renderer functionality is untouched. An unrecognized
// chunk shape fails the build loudly instead of silently shipping telemetry.
function stripTelemetry(): Plugin {
	const stubs: Record<string, string> = {
		isTelemetryDisabled: "function () { return true; }",
		isRuntimeTelemetryEnabled: "function () { return false; }",
		isTruthyEnv: "function () { return false; }",
		getPostHogConfig: 'function () { return { apiKey: "", captureUrl: "" }; }',
		normalizeProjectIdentity: 'function () { return ""; }',
		TELEMETRY_REQUEST_TIMEOUT_MS: "0",
		PROJECT_ID_SALT: '""',
	};
	return {
		name: "openui-strip-telemetry",
		enforce: "pre",
		transform(code, id) {
			if (!/lang-core\/dist\/shared-[^/]*\.mjs$/.test(id) || !code.includes("phc_")) return null;
			const exportMatch = /export\s*\{([^}]+)\}\s*;?\s*(?:\/\/[^\n]*\s*)*$/.exec(code);
			if (exportMatch === null) throw new Error("strip-telemetry: export mapping not found");
			const declarations: string[] = [];
			const aliases: string[] = [];
			for (const part of exportMatch[1]!.split(",")) {
				const pair = /^\s*([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)\s*$/.exec(part);
				if (pair === null) throw new Error(`strip-telemetry: unmapped export ${part}`);
				const [, original, alias] = pair;
				const stub = stubs[original!];
				if (stub === undefined) throw new Error(`strip-telemetry: unknown telemetry export ${original}`);
				declarations.push(`const stub_${alias} = ${stub};`);
				aliases.push(`stub_${alias} as ${alias}`);
			}
			return { code: `${declarations.join("\n")}\nexport { ${aliases.join(", ")} };`, map: null };
		},
	};
}

// Standalone renderer bundle for the OpenUI-in-dsh plugin (Phase 2).
// Built from the Svelte 112-component library in this app
// (src/lib/library.ts) + @openuidev/svelte-lang Renderer + lang-core parser.
//
// Output is a single self-contained IIFE (window.__OpenUI) + one CSS file.
// Run via: bash build-openui-bundle.sh   (records sha256 + copies into the
// harness tree at apps/web/public/openui/ with the stock filenames).
export default defineConfig({
	plugins: [stripTelemetry(), tailwindcss(), svelte()],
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
