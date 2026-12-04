<script lang="ts">
	import type { Snippet } from "svelte";

	type FmtObj = { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };
	type Fmt = string | FmtObj;

	let {
		props,
	}: {
		props: { from?: string[]; to?: string[]; values?: number[]; format?: Fmt; previous?: number[] };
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
			case "multiplier":
				return v.toFixed(1) + "x";
			default:
				return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
		}
	}

	const PALETTE = ["#0ea5e9", "#10b981", "#8b5cf6", "#f59e0b", "#f43f5e", "#06b6d4", "#84cc16", "#ec4899", "#f97316", "#6366f1"];
	const LOSS = /drop|exit|churn/i;

	const layout = $derived.by(() => {
		const from = props.from ?? [];
		const to = props.to ?? [];
		const values = props.values ?? [];
		const prev = props.previous ?? [];
		const raw = from.map((f, i) => ({ from: f, to: to[i] ?? "", value: values[i] ?? 0, previous: prev[i] }));
		const names: string[] = [];
		for (const l of raw) for (const n of [l.from, l.to]) if (n && !names.includes(n)) names.push(n);
		// Layers: longest-path relaxation; links that still loop back are dropped.
		const layer = new Map(names.map((n) => [n, 0]));
		for (let k = 0; k < names.length; k++)
			for (const l of raw) if ((layer.get(l.to) ?? 0) < (layer.get(l.from) ?? 0) + 1) layer.set(l.to, (layer.get(l.from) ?? 0) + 1);
		const links = raw.filter((l) => (layer.get(l.to) ?? 0) > (layer.get(l.from) ?? 0));
		const total = new Map<string, number>();
		const inSum = new Map(names.map((n) => [n, 0]));
		const outSum = new Map(names.map((n) => [n, 0]));
		for (const l of links) {
			outSum.set(l.from, (outSum.get(l.from) ?? 0) + l.value);
			inSum.set(l.to, (inSum.get(l.to) ?? 0) + l.value);
		}
		for (const n of names) total.set(n, Math.max(inSum.get(n) ?? 0, outSum.get(n) ?? 0));
		const maxLayer = Math.max(0, ...names.map((n) => layer.get(n) ?? 0));
		const colOf = (L: number) => names.filter((n) => layer.get(n) === L);
		const GAP = 16;
		let maxCol = 1;
		for (let L = 0; L <= maxLayer; L++) maxCol = Math.max(maxCol, colOf(L).reduce((a, n) => a + (total.get(n) ?? 0), 0));
		const scale = 330 / maxCol;
		const NODE_W = 14;
		const COL_W = 185;
		const nodes = new Map<string, { x: number; y: number; h: number; color: string }>();
		let height = 0;
		for (let L = 0; L <= maxLayer; L++) {
			let y = 6;
			for (const n of colOf(L)) {
				const h = Math.max(3, (total.get(n) ?? 0) * scale);
				nodes.set(n, { x: 6 + L * COL_W, y, h, color: LOSS.test(n) ? "#71717a" : PALETTE[names.indexOf(n) % PALETTE.length] });
				y += h + GAP;
			}
			height = Math.max(height, y - GAP + 6);
		}
		const outCur = new Map(names.map((n) => [n, nodes.get(n)?.y ?? 0]));
		const inCur = new Map(names.map((n) => [n, nodes.get(n)?.y ?? 0]));
		const paths = links.map((l) => {
			const s = nodes.get(l.from)!;
			const t = nodes.get(l.to)!;
			const w = Math.max(1, l.value * scale);
			const y1 = (outCur.get(l.from) ?? 0) + w / 2;
			const y2 = (inCur.get(l.to) ?? 0) + w / 2;
			outCur.set(l.from, (outCur.get(l.from) ?? 0) + w);
			inCur.set(l.to, (inCur.get(l.to) ?? 0) + w);
			const x1 = s.x + NODE_W;
			const x2 = t.x;
			return {
				d: `M ${x1} ${y1} C ${x1 + 55} ${y1}, ${x2 - 55} ${y2}, ${x2} ${y2}`,
				w,
				color: LOSS.test(l.to) ? "#71717a" : s.color,
				title: `${l.from} → ${l.to}: ${fmtVal(l.value, props.format)}${l.previous != null ? ` (was ${fmtVal(l.previous, props.format)})` : ""}`,
			};
		});
		return { nodes, names, total, paths, width: 6 + (maxLayer + 1) * COL_W + 60, height: Math.max(60, height) };
	});
</script>

<div class="overflow-x-auto rounded-xl border border-zinc-200 bg-white/80 p-3 backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
	<svg viewBox="0 0 {layout.width} {layout.height}" class="w-full min-w-[480px]" role="img">
		{#each layout.paths as p}
			<path d={p.d} fill="none" stroke={p.color} stroke-width={p.w} opacity="0.38">
				<title>{p.title}</title>
			</path>
		{/each}
		{#each layout.names as n}
			{@const node = layout.nodes.get(n)}
			{#if node}
				<rect x={node.x} y={node.y} width="14" height={node.h} rx="2" fill={node.color} />
				<text x={node.x + 19} y={node.y + 11} class="fill-zinc-800 text-[11px] font-semibold dark:fill-zinc-100">{n}</text>
				<text x={node.x + 19} y={node.y + 24} class="fill-zinc-500 text-[10px] dark:fill-zinc-400">{fmtVal(layout.total.get(n) ?? 0, props.format)}</text>
			{/if}
		{/each}
	</svg>
</div>
