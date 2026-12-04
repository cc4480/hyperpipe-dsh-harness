<script lang="ts">
	import type { Snippet } from "svelte";
	import EChart, { PALETTE, fmtVal } from "./EChart.svelte";

	type Fmt = string | { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };
	type Ref = { label: string; value: number; axis?: string | null };

	let {
		props,
	}: {
		props: {
			labels?: string[];
			xs?: (number | null)[];
			ys?: (number | null)[];
			xLabel?: string;
			yLabel?: string;
			xFormat?: Fmt;
			yFormat?: Fmt;
			sizes?: (number | null)[];
			groups?: string[];
			references?: Ref[];
			sizeLabel?: string;
			quadrants?: string[];
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	const option = $derived.by(() => {
		const xs = props.xs ?? [];
		const ys = props.ys ?? [];
		const labels = props.labels ?? [];
		const sizes = props.sizes ?? [];
		const groups = props.groups ?? [];
		const sizeVals = sizes.filter((v): v is number => v != null);
		const sMin = sizeVals.length ? Math.min(...sizeVals) : 0;
		const sMax = sizeVals.length ? Math.max(...sizeVals) : 1;
		const sizeOf = (v: number | null | undefined) =>
			v == null ? 9 : 7 + (sMax > sMin ? ((v - sMin) / (sMax - sMin)) * 16 : 6);

		const groupNames = [...new Set(groups.filter(Boolean))];
		const mkData = (gi: number | null) =>
			xs
				.map((x, i) => ({ x, y: ys[i], i }))
				.filter((p) => p.x != null && p.y != null && (gi == null || (groups[p.i] ?? "") === groupNames[gi]))
				.map((p) => ({
					name: labels[p.i] ?? "",
					value: [p.x, p.y],
					symbolSize: sizeOf(sizes[p.i]),
				}));

		const seriesOut: Record<string, unknown>[] = (
			groupNames.length ? groupNames.map((g, gi) => ({ name: g, data: mkData(gi) })) : [{ name: "Points", data: mkData(null) }]
		).map((s, si) => ({
			name: s.name,
			type: "scatter",
			data: s.data,
			itemStyle: { color: PALETTE[si % PALETTE.length], opacity: 0.85 },
			emphasis: { scale: 1.25 },
		}));

		if (seriesOut.length && props.references?.length) {
			(seriesOut[0] as Record<string, unknown>).markLine = {
				silent: true,
				symbol: "none",
				data: props.references.map((r) => ({
					[r.axis === "x" ? "xAxis" : "yAxis"]: r.value,
					label: {
						formatter: `${r.label} · ${fmtVal(r.value, r.axis === "x" ? props.xFormat : props.yFormat)}`,
						color: "#f59e0b",
						position: "insideEndTop",
						distance: 6,
					},
					lineStyle: { color: "#f59e0b", type: "dashed" },
				})),
			};
		}

		// Quadrant guides at the medians, labels in the corners.
		const med = (arr: (number | null)[]) => {
			const v = arr.filter((n): n is number => n != null).sort((a, b) => a - b);
			return v.length ? v[Math.floor(v.length / 2)] : 0;
		};
		const graphics: Record<string, unknown>[] = [];
		if (props.quadrants?.length === 4 && seriesOut.length) {
			const mx = med(xs);
			const my = med(ys);
			(seriesOut[0] as Record<string, unknown>).markLine = {
				...((seriesOut[0] as Record<string, unknown>).markLine as object | undefined),
				silent: true,
				symbol: "none",
				data: [
					...(((seriesOut[0] as Record<string, unknown>).markLine as { data?: unknown[] } | undefined)?.data ?? []),
					{ xAxis: mx, label: { show: false }, lineStyle: { color: "rgba(255,255,255,0.18)", type: "dotted" } },
					{ yAxis: my, label: { show: false }, lineStyle: { color: "rgba(255,255,255,0.18)", type: "dotted" } },
				],
			};
			const corners = [
				{ left: "7%", top: "9%" },
				{ right: "3%", top: "9%" },
				{ left: "7%", bottom: "12%" },
				{ right: "3%", bottom: "12%" },
			];
			props.quadrants.forEach((q, i) => {
				graphics.push({
					type: "text",
					...corners[i],
					style: { text: q, fill: "#71717a", font: "10px sans-serif" },
					silent: true,
				});
			});
		}

		return {
			animationDuration: 500,
			color: PALETTE,
			legend: groupNames.length
				? { data: groupNames, top: 0, right: 0, icon: "circle", itemWidth: 8, itemHeight: 8 }
				: undefined,
			tooltip: {
				formatter: (p: { name: string; value: [number, number] }) =>
					`${p.name ? p.name + "<br/>" : ""}${props.xLabel ?? "x"}: ${fmtVal(p.value[0], props.xFormat)}<br/>${props.yLabel ?? "y"}: ${fmtVal(p.value[1], props.yFormat)}`,
			},
			grid: { left: 6, right: 20, top: groupNames.length ? 30 : 14, bottom: 4, containLabel: true },
			xAxis: {
				type: "value",
				name: props.xLabel,
				nameLocation: "middle",
				nameGap: 26,
				scale: true,
				axisLabel: { formatter: (v: number) => fmtVal(v, props.xFormat) },
			},
			yAxis: {
				type: "value",
				name: props.yLabel,
				nameLocation: "middle",
				nameGap: 40,
				scale: true,
				axisLabel: { formatter: (v: number) => fmtVal(v, props.yFormat) },
			},
			graphic: graphics.length ? graphics : undefined,
			series: seriesOut,
		};
	});
</script>

<EChart {option} height={280} />
