<script lang="ts">
	import EChart, { PALETTE, areaGradient } from "./EChart.svelte";

	type Row = Record<string, string | number>;
	let {
		props,
	}: {
		props: {
			type: "bar" | "line" | "area" | "pie" | "donut" | "scatter";
			data: Row[];
			x?: string;
			series?: string[];
			format?: "number" | "percent";
			stacked?: boolean;
			height?: number;
		};
	} = $props();

	const option = $derived.by(() => {
		const rows = props.data ?? [];
		if (!rows.length) return { series: [] };
		const xKey =
			props.x ?? Object.keys(rows[0]).find((k) => typeof rows[0][k] === "string") ?? Object.keys(rows[0])[0];
		const seriesKeys =
			props.series ?? Object.keys(rows[0]).filter((k) => k !== xKey && typeof rows[0][k] === "number");
		const fmtAxis = (v: number) =>
			props.format === "percent" ? v + "%" : v.toLocaleString("en-US", { maximumFractionDigits: 1 });

		if (props.type === "pie" || props.type === "donut") {
			const key = seriesKeys[0];
			return {
				animationDuration: 500,
				color: PALETTE,
				tooltip: { trigger: "item" },
				legend: { bottom: 0, icon: "circle", itemWidth: 8, itemHeight: 8 },
				series: [
					{
						type: "pie",
						radius: props.type === "donut" ? ["45%", "70%"] : "70%",
						center: ["50%", "44%"],
						itemStyle: { borderColor: "rgba(24,24,27,0.9)", borderWidth: 2, borderRadius: 4 },
						label: { color: "#d4d4d8" },
						data: rows.map((r) => ({ name: String(r[xKey]), value: Number(r[key]) || 0 })),
					},
				],
			};
		}

		const cats = rows.map((r) => String(r[xKey]));
		return {
			animationDuration: 500,
			color: PALETTE,
			legend:
				seriesKeys.length > 1
					? { data: seriesKeys, top: 0, right: 0, icon: "roundRect", itemWidth: 12, itemHeight: 3 }
					: undefined,
			tooltip: { trigger: props.type === "scatter" ? "item" : "axis", axisPointer: { type: "shadow" } },
			grid: { left: 6, right: 10, top: seriesKeys.length > 1 ? 30 : 12, bottom: 2, containLabel: true },
			xAxis: {
				type: props.type === "scatter" ? "value" : "category",
				data: props.type === "scatter" ? undefined : cats,
				axisLabel: { hideOverlap: true, overflow: "truncate", width: 70, formatter: props.type === "scatter" ? fmtAxis : undefined },
			},
			yAxis: { type: "value", axisLabel: { formatter: fmtAxis } },
			series: seriesKeys.map((k, ki) => ({
				name: k,
				type: props.type === "area" ? "line" : props.type,
				data:
					props.type === "scatter"
						? rows.map((r) => [Number(r[xKey]) || 0, Number(r[k]) || 0])
						: rows.map((r) => Number(r[k]) || 0),
				smooth: props.type === "line" || props.type === "area",
				symbol: "circle",
				symbolSize: 6,
				areaStyle: props.type === "area" ? { color: areaGradient(PALETTE[ki % PALETTE.length]) } : undefined,
				stack: props.stacked ? "total" : undefined,
				itemStyle: { borderRadius: props.type === "bar" ? [3, 3, 0, 0] : undefined },
				barMaxWidth: 42,
			})),
		};
	});
</script>

<EChart {option} height={props.height ?? 260} group="oui-dash" />
