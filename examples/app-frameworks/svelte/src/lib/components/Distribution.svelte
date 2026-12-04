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
			mins: number[];
			q1s: number[];
			medians: number[];
			q3s: number[];
			maxes: number[];
			format?: Fmt;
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
	const LX = 118; // plot left (after labels)
	const RX = 622;
	const ROWH = 36;
	const labels = $derived(props.labels ?? []);
	const lo = $derived(Math.min(...(props.mins ?? [0])));
	const hi = $derived(Math.max(...(props.maxes ?? [1])));
	const x = (v: number) => LX + ((v - lo) / (hi - lo || 1)) * (RX - LX);
	const ticks = $derived([0, 1, 2, 3, 4].map((i) => lo + ((hi - lo) * i) / 4));
	const H = $derived(labels.length * ROWH + 24);
</script>

<div class="rounded-xl border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
	<svg viewBox="0 0 {W} {H}" class="w-full">
		{#each ticks as t}
			<line x1={x(t)} x2={x(t)} y1="2" y2={H - 22} stroke="currentColor" stroke-width="0.5" class="text-zinc-200 dark:text-zinc-800" />
			<text x={x(t)} y={H - 6} text-anchor="middle" font-size="10" class="fill-zinc-500 dark:fill-zinc-400">{fmt(t, props.format)}</text>
		{/each}
		{#each labels as label, i}
			{@const cy = i * ROWH + ROWH / 2}
			<text x={LX - 8} y={cy + 3.5} text-anchor="end" font-size="11.5" class="fill-zinc-700 dark:fill-zinc-200">{label}</text>
			<!-- whisker -->
			<line x1={x(props.mins[i])} x2={x(props.maxes[i])} y1={cy} y2={cy} stroke="#38bdf8" stroke-width="1.5" />
			<line x1={x(props.mins[i])} x2={x(props.mins[i])} y1={cy - 5} y2={cy + 5} stroke="#38bdf8" stroke-width="1.5" />
			<line x1={x(props.maxes[i])} x2={x(props.maxes[i])} y1={cy - 5} y2={cy + 5} stroke="#38bdf8" stroke-width="1.5" />
			<!-- box q1..q3 -->
			<rect x={x(props.q1s[i])} y={cy - 9} width={Math.max(1.5, x(props.q3s[i]) - x(props.q1s[i]))} height="18" rx="3" fill="#38bdf8" fill-opacity="0.3" stroke="#38bdf8" />
			<!-- median -->
			<line x1={x(props.medians[i])} x2={x(props.medians[i])} y1={cy - 9} y2={cy + 9} stroke="#0284c7" stroke-width="2.5" class="dark:stroke-sky-300" />
		{/each}
	</svg>
	<div class="mt-1 flex gap-4 text-[11px] text-zinc-500 dark:text-zinc-400">
		<span>Whiskers: min – max</span><span>Box: middle 50% (Q1 – Q3)</span><span>Line: median</span>
	</div>
</div>
