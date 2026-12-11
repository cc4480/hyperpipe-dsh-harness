<script lang="ts">
	import type { Snippet } from "svelte";

	type Fmt =
		| string
		| { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };
	type Item = { label: string; value: number; area: number; group?: string; gi: number };
	type Rect = Item & { x: number; y: number; w: number; h: number };

	let {
		props,
	}: {
		props: {
			labels: string[];
			values: number[];
			format?: Fmt;
			previous?: number[];
			groups?: string[];
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	const PALETTE = ["#38bdf8", "#34d399", "#fbbf24", "#a78bfa", "#fb7185", "#22d3ee", "#fb923c", "#a3e635", "#f472b6", "#94a3b8"];

	function fmt(v: number | null | undefined, f?: Fmt): string {
		if (v == null || Number.isNaN(v)) return "–";
		const o = typeof f === "object" && f ? f : { type: typeof f === "string" ? f : "number" };
		const dec = o.decimals;
		const trim = (n: number, d: number) =>
			n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: d });
		let s: string;
		switch (o.type) {
			case "compact":
				s = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v);
				break;
			case "currency":
				s = "$" + trim(v, dec ?? (Number.isInteger(v) ? 0 : 2));
				break;
			case "currency-compact":
				s = "$" + new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v);
				break;
			case "currency-precise":
				s = "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
				break;
			case "percent":
				s = trim(v, dec ?? 1) + "%";
				break;
			case "ratio":
				s = trim(v * 100, dec ?? 1) + "%";
				break;
			case "multiplier":
				s = trim(v, dec ?? 1) + "x";
				break;
			case "duration":
				s = v < 1 ? Math.round(v * 1000) + "ms" : v < 60 ? trim(v, 1) + "s" : Math.floor(v / 60) + "m " + Math.round(v % 60) + "s";
				break;
			case "ms":
				s = v < 1000 ? trim(v, 0) + " ms" : trim(v / 1000, 2) + " s";
				break;
			case "days":
				s = trim(v, dec ?? 1) + "d";
				break;
			default:
				s = trim(v, dec ?? 2);
		}
		return (o.prefix ?? "") + s + (o.suffix ?? "");
	}

	const W = 640;
	const H = 400;

	function layout(items: Item[], x: number, y: number, w: number, h: number): Rect[] {
		const out: Rect[] = [];
		let rest = items.filter((i) => i.area > 0);
		let cx = x;
		let cy = y;
		let cw = w;
		let ch = h;
		const sum = (row: Item[]) => row.reduce((a, b) => a + b.area, 0);
		const worst = (row: Item[], short: number) => {
			const s = sum(row);
			if (s <= 0) return Infinity;
			const mx = Math.max(...row.map((i) => i.area));
			const mn = Math.min(...row.map((i) => i.area));
			return Math.max((short * short * mx) / (s * s), (s * s) / (short * short * mn));
		};
		while (rest.length) {
			const short = Math.min(cw, ch);
			const row = [rest[0]];
			let i = 1;
			while (i < rest.length && worst([...row, rest[i]], short) <= worst(row, short)) {
				row.push(rest[i]);
				i++;
			}
			const s = sum(row);
			if (cw >= ch) {
				const sw = s / ch;
				let yy = cy;
				for (const it of row) {
					const ih = it.area / sw;
					out.push({ ...it, x: cx, y: yy, w: sw, h: ih });
					yy += ih;
				}
				cx += sw;
				cw -= sw;
			} else {
				const sh = s / cw;
				let xx = cx;
				for (const it of row) {
					const iw = it.area / sh;
					out.push({ ...it, x: xx, y: cy, w: iw, h: sh });
					xx += iw;
				}
				cy += sh;
				ch -= sh;
			}
			rest = rest.slice(row.length);
		}
		return out;
	}

	const total = $derived((props.values ?? []).reduce((a, b) => a + Math.max(0, b), 0) || 1);
	const groupNames = $derived([...new Set((props.groups ?? []).filter(Boolean))]);

	const rects = $derived.by((): Rect[] => {
		const items: Item[] = (props.labels ?? [])
			.map((label, i) => ({
				label,
				value: props.values[i] ?? 0,
				area: (Math.max(0, props.values[i] ?? 0) / total) * W * H,
				group: props.groups?.[i],
				gi: i,
			}))
			.filter((i) => i.value > 0);
		if (!props.groups?.length) return layout(items, 0, 0, W, H);
		const gItems: Item[] = groupNames.map((g, gi) => {
			const sum = items.filter((i) => i.group === g).reduce((a, b) => a + b.value, 0);
			return { label: g, value: sum, area: (sum / total) * W * H, gi };
		});
		const gRects = layout(gItems, 0, 0, W, H);
		const out: Rect[] = [];
		for (const gr of gRects) {
			const header = gr.h > 46 ? 17 : 0;
			const sub = items.filter((i) => i.group === gr.label);
			const subTotal = sub.reduce((a, b) => a + b.value, 0) || 1;
			const scaled = sub.map((i) => ({ ...i, area: (i.value / subTotal) * gr.w * (gr.h - header) }));
			out.push(...layout(scaled, gr.x, gr.y + header, gr.w, gr.h - header));
		}
		return out;
	});
	const groupRects = $derived.by(() => {
		if (!props.groups?.length) return [];
		const gItems: Item[] = groupNames.map((g, gi) => {
			const sum = (props.labels ?? []).reduce(
				(a, _l, i) => a + (props.groups?.[i] === g ? Math.max(0, props.values[i] ?? 0) : 0),
				0,
			);
			return { label: g, value: sum, area: (sum / total) * W * H, gi };
		});
		return layout(gItems.filter((i) => i.value > 0), 0, 0, W, H);
	});
	const colorOf = (r: Rect) =>
		props.groups?.length
			? PALETTE[Math.max(0, groupNames.indexOf(r.group ?? "")) % PALETTE.length]
			: PALETTE[r.gi % PALETTE.length];
</script>

<div class="rounded-xl border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
	<svg viewBox="0 0 {W} {H}" class="w-full">
		{#each groupRects as g}
			<rect x={g.x} y={g.y} width={g.w} height={g.h} fill="none" stroke="currentColor" class="text-zinc-400 dark:text-zinc-500" />
			{#if g.h > 46 && g.w > 50}
				<text x={g.x + 5} y={g.y + 12} font-size="10.5" font-weight="600" class="fill-zinc-600 dark:fill-zinc-300">{g.label}</text>
			{/if}
		{/each}
		{#each rects as r}
			<rect x={r.x + 0.75} y={r.y + 0.75} width={Math.max(0, r.w - 1.5)} height={Math.max(0, r.h - 1.5)} rx="2" fill={colorOf(r)} fill-opacity="0.82">
				<title>{r.label}: {fmt(r.value, props.format)} ({((r.value / total) * 100).toFixed(1)}%)</title>
			</rect>
			{#if r.w > 56 && r.h > 24}
				<text x={r.x + 5} y={r.y + 14} font-size="11" font-weight="600" fill="#09090b">{r.label}</text>
			{/if}
			{#if r.w > 56 && r.h > 40}
				<text x={r.x + 5} y={r.y + 28} font-size="10.5" fill="#09090b" fill-opacity="0.75">{fmt(r.value, props.format)}</text>
			{/if}
		{/each}
	</svg>
</div>
