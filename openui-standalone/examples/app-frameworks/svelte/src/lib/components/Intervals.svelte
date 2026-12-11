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
			estimates: number[];
			lows: number[];
			highs: number[];
			format?: Fmt;
			baseline?: number;
			baselineLabel?: string;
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
	const LX = 130;
	const RX = 548;
	const ROWH = 34;
	const labels = $derived(props.labels ?? []);
	const base = $derived(props.baseline ?? 0);
	const lo = $derived(Math.min(base, ...(props.lows ?? [0])));
	const hi = $derived(Math.max(base, ...(props.highs ?? [1])));
	const x = (v: number) => LX + ((v - lo) / (hi - lo || 1)) * (RX - LX);
	const H = $derived(labels.length * ROWH + 22);

	function color(i: number): string {
		const low = props.lows[i];
		const high = props.highs[i];
		if (low <= base && high >= base) return "#a1a1aa"; // crosses baseline → grey
		const above = low > base;
		if (props.goodWhen === "neutral") return "#38bdf8";
		const good = props.goodWhen === "down" ? !above : above;
		return good ? "#34d399" : "#fb7185";
	}
</script>

<div class="rounded-xl border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
	<svg viewBox="0 0 {W} {H}" class="w-full">
		<line x1={x(base)} x2={x(base)} y1="0" y2={H - 20} stroke="currentColor" stroke-dasharray="4 4" class="text-zinc-400 dark:text-zinc-500" />
		<text x={x(base)} y={H - 5} text-anchor="middle" font-size="10" class="fill-zinc-500 dark:fill-zinc-400">
			{props.baselineLabel ?? fmt(base, props.format)}
		</text>
		{#each labels as label, i}
			{@const cy = i * ROWH + ROWH / 2}
			{@const c = color(i)}
			<text x={LX - 8} y={cy + 3.5} text-anchor="end" font-size="11.5" class="fill-zinc-700 dark:fill-zinc-200">{label}</text>
			<line x1={x(props.lows[i])} x2={x(props.highs[i])} y1={cy} y2={cy} stroke={c} stroke-width="2.5" />
			<line x1={x(props.lows[i])} x2={x(props.lows[i])} y1={cy - 5} y2={cy + 5} stroke={c} stroke-width="2" />
			<line x1={x(props.highs[i])} x2={x(props.highs[i])} y1={cy - 5} y2={cy + 5} stroke={c} stroke-width="2" />
			<circle cx={x(props.estimates[i])} cy={cy} r="4.5" fill={c} />
			<text x={RX + 8} y={cy + 3.5} font-size="11" class="fill-zinc-600 dark:fill-zinc-300">
				{fmt(props.estimates[i], props.format)} [{fmt(props.lows[i], props.format)}, {fmt(props.highs[i], props.format)}]
			</text>
		{/each}
	</svg>
</div>
