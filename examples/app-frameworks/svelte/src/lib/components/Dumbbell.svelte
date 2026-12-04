<script lang="ts">
	import type { Snippet } from "svelte";

	type Fmt =
		| string
		| { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };

	let {
		props,
	}: {
		props: {
			labels: string[];
			before: number[];
			after: number[];
			format?: Fmt;
			beforeLabel?: string;
			afterLabel?: string;
			goodWhen?: string;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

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
	const LX = 118;
	const RX = 540;
	const ROWH = 34;
	const labels = $derived(props.labels ?? []);
	const lo = $derived(Math.min(...(props.before ?? [0]), ...(props.after ?? [0])));
	const hi = $derived(Math.max(...(props.before ?? [1]), ...(props.after ?? [1])));
	const x = (v: number) => LX + ((v - lo) / (hi - lo || 1)) * (RX - LX);
	const H = $derived(labels.length * ROWH + 8);

	function deltaTone(b: number, a: number): string {
		const d = a - b;
		if (d === 0) return "fill-zinc-500 dark:fill-zinc-400";
		const good = props.goodWhen === "down" ? d < 0 : props.goodWhen === "neutral" ? null : d > 0;
		if (good === null) return "fill-zinc-500 dark:fill-zinc-400";
		return good ? "fill-emerald-600 dark:fill-emerald-400" : "fill-rose-600 dark:fill-rose-400";
	}
</script>

<div class="rounded-xl border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
	<div class="mb-2 flex gap-4 text-xs text-zinc-600 dark:text-zinc-300">
		<span class="flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-zinc-400"></span>{props.beforeLabel ?? "Before"}</span>
		<span class="flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-sky-500"></span>{props.afterLabel ?? "After"}</span>
	</div>
	<svg viewBox="0 0 {W} {H}" class="w-full">
		{#each labels as label, i}
			{@const cy = i * ROWH + ROWH / 2}
			{@const b = props.before[i]}
			{@const a = props.after[i]}
			<text x={LX - 8} y={cy + 3.5} text-anchor="end" font-size="11.5" class="fill-zinc-700 dark:fill-zinc-200">{label}</text>
			<line x1={x(b)} x2={x(a)} y1={cy} y2={cy} stroke="currentColor" stroke-width="2" class="text-zinc-300 dark:text-zinc-600" />
			<circle cx={x(b)} cy={cy} r="5" fill="#a1a1aa" />
			<circle cx={x(a)} cy={cy} r="5" fill="#38bdf8" />
			<text x={RX + 10} y={cy + 3.5} font-size="11" class={deltaTone(b, a)}>
				{fmt(b, props.format)} → {fmt(a, props.format)} ({a - b >= 0 ? "+" : ""}{fmt(a - b, props.format)})
			</text>
		{/each}
	</svg>
</div>
