<script lang="ts">
	import type { Snippet } from "svelte";
	import EChart, { PALETTE, fmtVal } from "./EChart.svelte";

	type Series = {
		name: string;
		values: (number | null)[];
		previous?: (number | null)[] | null;
		mark?: string | null;
	};
	type Ref = { label: string; value: number; axis?: string | null };
	type Fmt = string | { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };

	let {
		props,
	}: {
		props: {
			labels: string[];
			series: Series[];
			format?: Fmt;
			orientation?: string;
			stacked?: boolean | string;
			goodWhen?: string;
			references?: Ref[];
			diverging?: string[];
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	const labels = $derived(props.labels ?? []);
	const series = $derived(props.series ?? []);
	const horizontal = $derived(props.orientation === "horizontal");
	const percent = $derived(props.stacked === "percent");
	const stacked = $derived(!!props.stacked);

	const option = $derived.by(() => {
		const totals = labels.map((_, i) => series.reduce((a, s) => a + Math.abs(s.values[i] ?? 0), 0));
		const norm = (vals: (number | null)[]) =>
			percent ? vals.map((v, i) => (v == null ? null : totals[i] ? (v / totals[i]) * 100 : 0)) : vals;
		const out: Record<string, unknown>[] = [];
		series.forEach((s, si) => {
			const color = PALETTE[si % PALETTE.length];
			const isDiv = (props.diverging ?? []).includes(s.name);
			const data = norm(s.values).map((v) => (isDiv && v != null ? -Math.abs(v) : v));
			out.push({
				name: s.name,
				type: "bar",
				data,
				stack: stacked || isDiv ? (isDiv ? "div" : "total") : undefined,
				itemStyle: { color, borderRadius: horizontal ? [0, 3, 3, 0] : [3, 3, 0, 0] },
				barMaxWidth: 42,
				label:
					horizontal && series.length === 1
						? { show: true, position: "right", color: "#a1a1aa", formatter: (p: { value: number }) => fmtVal(Math.abs(p.value), props.format) }
						: undefined,
				emphasis: { focus: "series" },
			});
		});
		if (out.length && props.references?.length) {
			(out[0] as Record<string, unknown>).markLine = {
				silent: true,
				symbol: "none",
				data: props.references.map((r) => ({
					[horizontal ? "xAxis" : "yAxis"]: r.value,
					label: { formatter: `${r.label} · ${fmtVal(r.value, props.format)}`, color: "#f59e0b" },
					lineStyle: { color: "#f59e0b", type: "dashed" },
				})),
			};
		}
		const catAxis = {
			type: "category",
			data: horizontal ? [...labels].reverse() : labels,
			axisLabel: { hideOverlap: true, overflow: "truncate", width: horizontal ? 110 : 70 },
		};
		if (horizontal) {
			// ECharts plots the first category at the bottom; reverse data to keep label order top-down.
			out.forEach((s) => {
				s.data = [...(s.data as (number | null)[])].reverse();
			});
		}
		const valAxis = {
			type: "value",
			max: percent ? 100 : undefined,
			axisLabel: { formatter: (v: number) => (percent ? v + "%" : fmtVal(Math.abs(v), props.format)) },
		};
		return {
			animationDuration: 500,
			color: PALETTE,
			legend:
				series.length > 1
					? { data: series.map((s) => s.name), top: 0, right: 0, icon: "roundRect", itemWidth: 12, itemHeight: 3 }
					: undefined,
			tooltip: {
				trigger: "axis",
				axisPointer: { type: "shadow" },
				valueFormatter: (v: unknown) => (typeof v === "number" ? fmtVal(Math.abs(v), props.format) : String(v ?? "–")),
			},
			grid: { left: 6, right: horizontal ? 44 : 10, top: series.length > 1 ? 30 : 12, bottom: 2, containLabel: true },
			xAxis: horizontal ? valAxis : catAxis,
			yAxis: horizontal ? catAxis : valAxis,
			series: out,
		};
	});
</script>

<EChart {option} height={260} group="oui-dash" />
