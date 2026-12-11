<script lang="ts">
	import type { Snippet } from "svelte";
	import EChart, { fmtVal } from "./EChart.svelte";

	type Fmt = string | { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };

	let {
		props,
	}: {
		props: {
			rows?: string[];
			columns?: string[];
			values?: (number | null)[];
			format?: Fmt;
			showValues?: boolean;
			midpoint?: number;
			view?: string;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	let view = $state(props.view ?? "count");

	const rows = $derived(props.rows ?? []);
	const cols = $derived(props.columns ?? []);
	const vals = $derived(props.values ?? []);

	const option = $derived.by(() => {
		const data: [number, number, number][] = [];
		let min = Infinity;
		let max = -Infinity;
		rows.forEach((_, ri) => {
			cols.forEach((_, ci) => {
				const v = vals[ri * cols.length + ci];
				if (v != null) {
					data.push([ci, ri, v]);
					if (v < min) min = v;
					if (v > max) max = v;
				}
			});
		});
		if (!data.length) return { series: [] };
		const rowTotals = rows.map((_, ri) => cols.reduce((a, _, ci) => a + (vals[ri * cols.length + ci] ?? 0), 0));
		const grand = rowTotals.reduce((a, b) => a + b, 0);
		const labelFor = (p: { value: [number, number, number] }) => {
			const [ci, ri, v] = p.value;
			if (view === "none" || props.showValues === false) return "";
			if (view === "total") return grand ? ((v / grand) * 100).toFixed(0) + "%" : "";
			if (view === "row") return rowTotals[ri] ? ((v / rowTotals[ri]) * 100).toFixed(0) + "%" : "";
			return fmtVal(v, props.format);
		};
		const mid = props.midpoint;
		return {
			animationDuration: 400,
			tooltip: {
				formatter: (p: { value: [number, number, number] }) =>
					`${rows[p.value[1]]} · ${cols[p.value[0]]}: ${fmtVal(p.value[2], props.format)}`,
			},
			grid: { left: 4, right: 8, top: 8, bottom: 4, containLabel: true },
			xAxis: {
				type: "category",
				data: cols,
				splitArea: { show: true },
				axisLabel: { hideOverlap: true, overflow: "truncate", width: 64, interval: 0, rotate: cols.length > 6 ? 30 : 0 },
			},
			yAxis: {
				type: "category",
				data: rows,
				inverse: true,
				splitArea: { show: true },
				axisLabel: { overflow: "truncate", width: 84 },
			},
			visualMap: {
				show: false,
				min: mid != null ? mid - Math.max(Math.abs(max - mid), Math.abs(mid - min)) : min,
				max: mid != null ? mid + Math.max(Math.abs(max - mid), Math.abs(mid - min)) : max,
				inRange: {
					color:
						mid != null
							? ["#0ea5e9", "#164e63", "#27272a", "#7f1d1d", "#f43f5e"]
							: ["#27272a", "#164e63", "#0369a1", "#0ea5e9", "#7dd3fc"],
				},
			},
			series: [
				{
					type: "heatmap",
					data,
					label: { show: true, color: "#e4e4e7", fontSize: 11, formatter: labelFor },
					itemStyle: { borderColor: "rgba(24,24,27,0.85)", borderWidth: 2, borderRadius: 3 },
					emphasis: { itemStyle: { shadowBlur: 8, shadowColor: "rgba(0,0,0,0.5)" } },
				},
			],
		};
	});

	const height = $derived(Math.max(140, 56 + rows.length * 34));
</script>

<div class="rounded-xl border border-zinc-200 bg-white/80 p-3 backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
	<div class="mb-1 flex flex-wrap items-center justify-end gap-1 text-xs">
		{#each [["count", "Count"], ["total", "% of total"], ["row", "% of row"], ["none", "None"]] as [v, label]}
			<button
				class="cursor-pointer rounded-md border px-2 py-0.5 {view === v
					? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
					: 'border-zinc-300 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400'}"
				onclick={() => (view = v)}
			>
				{label}
			</button>
		{/each}
	</div>
	<EChart {option} {height} />
</div>
