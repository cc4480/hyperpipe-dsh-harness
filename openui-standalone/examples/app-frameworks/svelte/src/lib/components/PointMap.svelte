<script lang="ts">
	import type { Snippet } from "svelte";

	// No map library: places plot as sized circles on a plain lat/lon
	// (equirectangular) SVG panel, with the repo's ranked list beside it.
	type FmtObj = { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };
	type Fmt = string | FmtObj;

	let {
		props,
	}: {
		props: {
			region?: string;
			labels?: string[];
			lats?: number[];
			lons?: number[];
			values?: number[];
			format?: Fmt;
			previous?: number[];
			goodWhen?: string;
			groups?: string[];
			valueLabel?: string;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	function fmtVal(v: number, f?: Fmt): string {
		if (f == null) return v.toLocaleString("en-US", { maximumFractionDigits: 1 });
		const t = typeof f === "string" ? f : f.type;
		const sym = typeof f === "object" && f.currency && f.currency !== "USD" ? f.currency + " " : "$";
		switch (t) {
			case "compact":
				return v.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 2 });
			case "currency":
				return sym + v.toLocaleString("en-US", { maximumFractionDigits: 0 });
			case "currency-compact":
				return sym + v.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 2 });
			case "percent":
				return v.toFixed(1) + "%";
			case "ratio":
				return (v * 100).toFixed(1) + "%";
			default:
				return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
		}
	}

	const PALETTE = ["#0ea5e9", "#10b981", "#8b5cf6", "#f59e0b", "#f43f5e", "#06b6d4", "#84cc16", "#ec4899"];
	const W = 720;
	const H = 380;

	const plot = $derived.by(() => {
		const us = props.region === "us";
		const lonR: [number, number] = us ? [-126, -66] : [-180, 180];
		const latR: [number, number] = us ? [23, 50] : [-58, 84];
		const pts = (props.labels ?? []).map((label, i) => ({
			label,
			lat: props.lats?.[i] ?? 0,
			lon: props.lons?.[i] ?? 0,
			value: props.values?.[i] ?? 0,
			prev: props.previous?.[i],
			group: props.groups?.[i] || undefined,
		}));
		const max = Math.max(1, ...pts.map((p) => p.value));
		const sx = (lon: number) => ((lon - lonR[0]) / (lonR[1] - lonR[0])) * W;
		const sy = (lat: number) => H - ((lat - latR[0]) / (latR[1] - latR[0])) * H;
		const groupNames: string[] = [];
		for (const p of pts) if (p.group && !groupNames.includes(p.group)) groupNames.push(p.group);
		const labeled = new Set([...pts].sort((a, b) => b.value - a.value).slice(0, 8).map((p) => p.label));
		const ranked = [...pts].sort((a, b) => b.value - a.value).slice(0, 10);
		const gridStep = us ? 15 : 30;
		const gridLons = Array.from({ length: Math.floor((lonR[1] - lonR[0]) / gridStep) + 1 }, (_, i) => lonR[0] + i * gridStep);
		const gridLats = Array.from({ length: Math.floor((latR[1] - latR[0]) / gridStep) + 1 }, (_, i) => latR[0] + i * gridStep);
		return { pts, max, sx, sy, groupNames, labeled, ranked, gridLons, gridLats };
	});

	const colorOf = (g?: string) => (g ? PALETTE[plot.groupNames.indexOf(g) % PALETTE.length] : "#0ea5e9");

	function delta(p: { value: number; prev?: number }): { text: string; cls: string } | null {
		if (p.prev == null || !p.prev) return null;
		const d = ((p.value - p.prev) / p.prev) * 100;
		const good = props.goodWhen === "down" ? d < 0 : props.goodWhen === "neutral" ? null : d > 0;
		return {
			text: `${d >= 0 ? "+" : ""}${d.toFixed(1)}%`,
			cls: good == null ? "text-zinc-400" : good ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400",
		};
	}
</script>

<div class="rounded-xl border border-zinc-200 bg-white/80 p-4 backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
	<div class="flex flex-col gap-4 lg:flex-row">
		<div class="flex-1">
			<svg viewBox="0 0 {W} {H}" class="w-full rounded-lg bg-zinc-50 dark:bg-zinc-800/40" role="img">
				{#each plot.gridLons as lon}
					<line x1={plot.sx(lon)} x2={plot.sx(lon)} y1="0" y2={H} stroke="#a1a1aa" stroke-opacity="0.15" />
				{/each}
				{#each plot.gridLats as lat}
					<line x1="0" x2={W} y1={plot.sy(lat)} y2={plot.sy(lat)} stroke="#a1a1aa" stroke-opacity="0.15" />
				{/each}
				{#each plot.pts as p}
					{@const r = 3 + 13 * Math.sqrt(Math.max(0, p.value) / plot.max)}
					<circle cx={plot.sx(p.lon)} cy={plot.sy(p.lat)} r={r} fill={colorOf(p.group)} fill-opacity="0.65" stroke={colorOf(p.group)}>
						<title>{p.label}: {fmtVal(p.value, props.format)}{p.group ? ` (${p.group})` : ""}</title>
					</circle>
					{#if plot.labeled.has(p.label)}
						<text x={plot.sx(p.lon) + r + 3} y={plot.sy(p.lat) + 3} class="fill-zinc-600 text-[10px] dark:fill-zinc-300">{p.label}</text>
					{/if}
				{/each}
			</svg>
			{#if plot.groupNames.length}
				<div class="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
					{#each plot.groupNames as g}
						<span class="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
							<span class="h-2 w-2 rounded-full" style="background: {colorOf(g)}"></span>{g}
						</span>
					{/each}
				</div>
			{/if}
		</div>
		<div class="flex w-full flex-col gap-1.5 lg:w-64">
			{#if props.valueLabel}
				<span class="text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">{props.valueLabel}</span>
			{/if}
			{#each plot.ranked as p, i}
				<div class="flex items-center gap-2 text-sm">
					<span class="w-5 text-right text-xs text-zinc-400">{i + 1}</span>
					<span class="flex-1 truncate font-medium text-zinc-700 dark:text-zinc-200">{p.label}</span>
					<span class="font-semibold text-zinc-800 tabular-nums dark:text-zinc-100">{fmtVal(p.value, props.format)}</span>
					{#if delta(p)}<span class="text-xs font-medium tabular-nums {delta(p)!.cls}">{delta(p)!.text}</span>{/if}
				</div>
			{/each}
		</div>
	</div>
</div>
