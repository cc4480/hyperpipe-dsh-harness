<script lang="ts">
	import type { Snippet } from "svelte";
	import EChart, { PALETTE, fmtVal } from "./EChart.svelte";

	type Fmt = string | { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };
	type Segment = { name: string; values: (number | null)[] };

	let {
		props,
	}: {
		props: {
			labels?: string[];
			values?: number[];
			format?: Fmt;
			previous?: number[];
			shape?: string;
			segments?: Segment[];
			basis?: string;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	let basis = $state(props.basis ?? "step");

	const steps = $derived(
		(props.labels ?? []).map((label, i) => ({ label, value: props.values?.[i] ?? 0, prev: props.previous?.[i] })),
	);
	const first = $derived(steps[0]?.value || 1);
	const stepConv = $derived(
		steps.map((s, i) => (i === 0 ? 100 : steps[i - 1].value ? (s.value / steps[i - 1].value) * 100 : 0)),
	);
	const weakest = $derived.by(() => {
		let w = -1;
		let min = Infinity;
		stepConv.forEach((c, i) => {
			if (i > 0 && c < min) {
				min = c;
				w = i;
			}
		});
		return w;
	});

	const option = $derived.by(() => {
		const conv = (i: number) => (basis === "total" ? (steps[i].value / first) * 100 : stepConv[i]);
		const segSeries = (props.segments ?? []).map((seg, si) => ({
			name: seg.name,
			type: "funnel",
			left: "4%",
			width: "58%",
			sort: props.shape === "pyramid" ? "ascending" : "descending",
			gap: 2,
			label: { show: false },
			itemStyle: { opacity: 0.55 },
			data: steps.map((s, i) => ({ name: s.label, value: seg.values[i] ?? 0 })),
			color: [PALETTE[si % PALETTE.length]],
			z: 1,
		}));
		return {
			animationDuration: 500,
			color: PALETTE,
			legend: props.segments?.length
				? { data: props.segments.map((s) => s.name), top: 0, right: 0, icon: "roundRect", itemWidth: 12, itemHeight: 3 }
				: undefined,
			tooltip: {
				formatter: (p: { name: string; value: number; seriesName?: string }) => {
					const i = steps.findIndex((s) => s.label === p.name);
					const prev = i >= 0 ? steps[i].prev : undefined;
					let s = `${p.seriesName ? p.seriesName + " · " : ""}${p.name}: ${fmtVal(p.value, props.format)}`;
					if (i > 0) s += `<br/>Step conversion: ${stepConv[i].toFixed(1)}% · of first: ${((steps[i].value / first) * 100).toFixed(1)}%`;
					if (prev != null) {
						const d = prev ? ((p.value - prev) / Math.abs(prev)) * 100 : 0;
						s += `<br/>Previous: ${fmtVal(prev, props.format)} (${d >= 0 ? "+" : ""}${d.toFixed(1)}%)`;
					}
					return s;
				},
			},
			series: [
				...segSeries,
				{
					type: "funnel",
					left: "4%",
					width: "58%",
					top: props.segments?.length ? 26 : 4,
					bottom: 4,
					sort: props.shape === "pyramid" ? "ascending" : "descending",
					gap: 2,
					label: {
						show: true,
						position: "right",
						color: "#d4d4d8",
						formatter: (p: { name: string; value: number; dataIndex: number }) =>
							`${p.name}  ${fmtVal(p.value, props.format)} · ${conv(p.dataIndex).toFixed(1)}%`,
					},
					labelLine: { lineStyle: { color: "rgba(255,255,255,0.25)" } },
					itemStyle: { borderColor: "rgba(24,24,27,0.9)", borderWidth: 1 },
					data: steps.map((s, i) => ({
						name: s.label,
						value: s.value,
						itemStyle:
							i === weakest
								? { borderColor: "#fb7185", borderWidth: 2, shadowBlur: 6, shadowColor: "rgba(251,113,133,0.45)" }
								: undefined,
					})),
				},
			],
		};
	});
</script>

<div>
	<div class="mb-1 flex items-center justify-end gap-1 text-xs">
		{#each [["step", "Step"], ["total", "Of first"]] as [v, label]}
			<button
				class="cursor-pointer rounded-md border px-2 py-0.5 {basis === v
					? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
					: 'border-zinc-300 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400'}"
				onclick={() => (basis = v)}
			>
				{label}
			</button>
		{/each}
	</div>
	<EChart {option} height={Math.max(180, steps.length * 52)} />
	{#if weakest >= 0}
		<div class="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
			Weakest step: <span class="font-medium text-rose-600 dark:text-rose-400">{steps[weakest].label}</span>
			at {stepConv[weakest].toFixed(1)}% step conversion
		</div>
	{/if}
</div>
