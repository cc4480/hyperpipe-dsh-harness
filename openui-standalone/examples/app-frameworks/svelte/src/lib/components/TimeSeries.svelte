<script lang="ts">
	import type { Snippet } from "svelte";
	import EChart, { PALETTE, areaGradient, fmtVal } from "./EChart.svelte";

	type Series = {
		name: string;
		values: (number | null)[];
		previous?: (number | null)[] | null;
		mark?: string | null;
		lows?: (number | null)[] | null;
		highs?: (number | null)[] | null;
	};
	type Ref = { label: string; value: number; axis?: string | null };
	type Marker = { label: string; at: string };
	type Fmt = string | { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };

	let {
		props,
	}: {
		props: {
			labels: string[];
			series: Series[];
			type?: string;
			format?: Fmt;
			stacked?: boolean | string;
			references?: Ref[];
			goodWhen?: string;
			markers?: Marker[];
			curve?: string;
			forecastFrom?: string;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	const labels = $derived(props.labels ?? []);
	const series = $derived(props.series ?? []);
	const forecastIdx = $derived(props.forecastFrom ? labels.indexOf(props.forecastFrom) : -1);
	const percent = $derived(props.stacked === "percent");
	const stacked = $derived(!!props.stacked);

	const option = $derived.by(() => {
		const totals = labels.map((_, i) => series.reduce((a, s) => a + (s.values[i] ?? 0), 0));
		const norm = (vals: (number | null)[]) =>
			percent ? vals.map((v, i) => (v == null ? null : totals[i] ? (v / totals[i]) * 100 : 0)) : vals;
		const allVals = series.flatMap((s) => norm(s.values).filter((v): v is number => v != null));
		const lo = allVals.length ? Math.min(...allVals) : 0;
		const hi = allVals.length ? Math.max(...allVals) : 0;
		const yMin = percent ? 0 : lo >= 0 ? (lo > 0 && hi > 0 && (hi - lo) / lo < 0.1 ? undefined : 0) : undefined;

		const out: Record<string, unknown>[] = [];
		series.forEach((s, si) => {
			const color = PALETTE[si % PALETTE.length];
			const mark = s.mark ?? props.type ?? "line";
			const base: Record<string, unknown> = {
				name: s.name,
				type: mark === "area" ? "line" : mark,
				data: norm(s.values),
				smooth: props.curve === "step" ? false : props.curve !== "linear",
				step: props.curve === "step" ? "middle" : false,
				symbol: "circle",
				symbolSize: 5,
				connectNulls: true,
				lineStyle: { width: 2, color },
				itemStyle: { color },
				emphasis: { focus: "series" },
			};
			if (mark === "area") base.areaStyle = { color: areaGradient(color) };
			if (stacked) base.stack = "total";
			if (forecastIdx > 0) {
				base.data = norm(s.values).map((v, i) => (i <= forecastIdx ? v : null));
				out.push(base);
				out.push({
					name: s.name + " (forecast)",
					type: base.type,
					data: norm(s.values).map((v, i) => (i >= forecastIdx ? v : null)),
					smooth: base.smooth,
					symbol: "circle",
					symbolSize: 4,
					connectNulls: true,
					lineStyle: { width: 2, type: "dashed", color },
					itemStyle: { color },
					areaStyle: mark === "area" ? { color, opacity: 0.07 } : undefined,
					stack: stacked ? "total-f" : undefined,
				});
			} else {
				out.push(base);
			}
			if (s.previous?.length) {
				out.push({
					name: s.name + " · prev",
					type: "line",
					data: norm(s.previous),
					smooth: true,
					symbol: "none",
					connectNulls: true,
					lineStyle: { width: 1.5, type: "dashed", color: "#71717a" },
					itemStyle: { color: "#71717a" },
					emphasis: { disabled: true },
				});
			}
			if (s.lows?.length && s.highs?.length) {
				out.push({
					name: s.name + " band-lo",
					type: "line",
					data: s.lows,
					stack: "band" + si,
					symbol: "none",
					lineStyle: { width: 0 },
					itemStyle: { color },
					emphasis: { disabled: true },
					silent: true,
				});
				out.push({
					name: s.name + " band",
					type: "line",
					data: s.highs.map((h, i) => (h == null || s.lows?.[i] == null ? null : h - (s.lows?.[i] ?? 0))),
					stack: "band" + si,
					symbol: "none",
					lineStyle: { width: 0 },
					areaStyle: { color: areaGradient(color) },
					itemStyle: { color },
					emphasis: { disabled: true },
					silent: true,
				});
			}
		});

		if (out.length) {
			const first = out[0] as Record<string, unknown>;
			const markLines: Record<string, unknown>[] = [];
			(props.references ?? []).forEach((r) => {
				markLines.push({
					yAxis: r.value,
					label: { formatter: `${r.label} · ${fmtVal(r.value, props.format)}`, color: "#f59e0b", position: "insideEndTop" },
					lineStyle: { color: "#f59e0b", type: "dashed" },
				});
			});
			(props.markers ?? []).forEach((m) => {
				if (labels.includes(m.at)) {
					markLines.push({
						xAxis: m.at,
						label: { formatter: m.label, color: "#a1a1aa", position: "insideEndTop" },
						lineStyle: { color: "rgba(255,255,255,0.35)", type: "dotted" },
					});
				}
			});
			if (markLines.length) first.markLine = { silent: true, symbol: "none", data: markLines };
			if (forecastIdx > 0) {
				first.markArea = {
					silent: true,
					itemStyle: { color: "rgba(255,255,255,0.04)" },
					label: { color: "#a1a1aa", formatter: "forecast" },
					data: [[{ xAxis: labels[forecastIdx] }, { xAxis: labels[labels.length - 1] }]],
				};
			}
		}

		return {
			animationDuration: 500,
			color: PALETTE,
			legend:
				series.length > 1
					? { data: series.map((s) => s.name), top: 0, right: 0, icon: "roundRect", itemWidth: 12, itemHeight: 3 }
					: undefined,
			tooltip: {
				trigger: "axis",
				valueFormatter: (v: unknown) => (typeof v === "number" ? fmtVal(v, props.format) : String(v ?? "–")),
			},
			grid: { left: 6, right: 10, top: series.length > 1 ? 30 : 12, bottom: 2, containLabel: true },
			xAxis: {
				type: "category",
				data: labels,
				boundaryGap: props.type === "bar" || series.some((s) => s.mark === "bar"),
				axisLabel: { hideOverlap: true, overflow: "truncate", width: 70 },
			},
			yAxis: {
				type: "value",
				min: yMin,
				max: percent ? 100 : undefined,
				axisLabel: { formatter: (v: number) => (percent ? v + "%" : fmtVal(v, props.format)) },
			},
			series: out,
		};
	});
</script>

<EChart {option} height={260} group="oui-dash" />
