<script lang="ts">
	import type { Snippet } from "svelte";
	import EChart, { PALETTE, fmtVal } from "./EChart.svelte";

	type Fmt = string | { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };

	let {
		props,
	}: {
		props: {
			labels: string[];
			values: number[];
			format?: Fmt;
			centerLabel?: string;
			previous?: number[];
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	const labels = $derived(props.labels ?? []);
	const values = $derived(props.values ?? []);
	const total = $derived(values.reduce((a, b) => a + (b ?? 0), 0));

	const option = $derived({
		animationDuration: 500,
		color: PALETTE,
		tooltip: {
			trigger: "item",
			formatter: (p: { name: string; value: number; percent: number }) =>
				`${p.name}: ${fmtVal(p.value, props.format)} (${p.percent.toFixed(1)}%)`,
		},
		title: {
			text: props.centerLabel ?? fmtVal(total, props.format),
			left: "center",
			top: "center",
			textStyle: { fontSize: 15, fontWeight: 600, color: "#e4e4e7" },
		},
		series: [
			{
				type: "pie",
				radius: ["62%", "85%"],
				center: ["50%", "50%"],
				avoidLabelOverlap: true,
				label: { show: false },
				labelLine: { show: false },
				itemStyle: { borderColor: "rgba(24,24,27,0.9)", borderWidth: 2, borderRadius: 4 },
				data: labels.map((name, i) => ({ name, value: values[i] ?? 0 })),
			},
		],
	});

	function delta(i: number): { text: string; cls: string } | null {
		const prev = props.previous?.[i];
		const cur = values[i];
		if (prev == null || cur == null || prev === 0) return null;
		const d = ((cur - prev) / Math.abs(prev)) * 100;
		return {
			text: `${d > 0 ? "▲" : d < 0 ? "▼" : ""}${Math.abs(d).toFixed(1)}%`,
			cls: d > 0 ? "text-emerald-600 dark:text-emerald-400" : d < 0 ? "text-red-600 dark:text-red-400" : "text-zinc-500",
		};
	}
</script>

<div class="flex flex-wrap items-center gap-3">
	<div class="w-44 shrink-0">
		<EChart {option} height={176} />
	</div>
	<div class="flex min-w-36 flex-1 flex-col gap-1.5">
		{#each labels as label, i}
			{@const d = delta(i)}
			<div class="flex items-baseline gap-2 text-sm">
				<span class="h-2.5 w-2.5 shrink-0 translate-y-[-1px] rounded-sm" style="background: {PALETTE[i % PALETTE.length]}"></span>
				<span class="min-w-0 flex-1 truncate text-zinc-700 dark:text-zinc-200">{label}</span>
				{#if d}<span class="text-xs font-medium {d.cls}">{d.text}</span>{/if}
				<span class="font-mono font-semibold text-zinc-900 dark:text-zinc-50">{fmtVal(values[i] ?? 0, props.format)}</span>
				<span class="w-11 text-right text-xs text-zinc-500 dark:text-zinc-400"
					>{total ? (((values[i] ?? 0) / total) * 100).toFixed(1) : "0.0"}%</span
				>
			</div>
		{/each}
	</div>
</div>
