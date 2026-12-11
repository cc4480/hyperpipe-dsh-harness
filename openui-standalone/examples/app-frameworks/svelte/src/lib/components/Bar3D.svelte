<script lang="ts">
	import EChartGL, { GL_AXIS, GL_GRID } from "./EChartGL.svelte";
	import { PALETTE } from "./EChart.svelte";

	let {
		props,
	}: {
		props: {
			xLabels?: string[];
			yLabels?: string[];
			values?: (number | null)[];
		};
	} = $props();

	const option = $derived.by(() => {
		const xs = props.xLabels ?? [];
		const ys = props.yLabels ?? [];
		const vals = props.values ?? [];
		const data: [number, number, number][] = [];
		let min = Infinity;
		let max = -Infinity;
		ys.forEach((_, yi) => {
			xs.forEach((_, xi) => {
				const v = vals[yi * xs.length + xi];
				if (v == null) return;
				data.push([xi, yi, v]);
				if (v < min) min = v;
				if (v > max) max = v;
			});
		});
		if (!data.length) return null;
		return {
			tooltip: {},
			visualMap: {
				min,
				max,
				calculable: true,
				dimension: 2,
				inRange: { color: [PALETTE[0], PALETTE[1], PALETTE[3], PALETTE[4]] },
				textStyle: { color: "#a1a1aa" },
				right: 4,
				top: 8,
			},
			xAxis3D: { type: "category", data: xs, ...GL_AXIS },
			yAxis3D: { type: "category", data: ys, ...GL_AXIS },
			zAxis3D: { type: "value", ...GL_AXIS },
			grid3D: { ...GL_GRID, boxHeight: 90 },
			series: [
				{
					type: "bar3D",
					data,
					shading: "lambert",
					barSize: Math.max(4, Math.min(14, 120 / Math.max(xs.length, ys.length))),
					label: { show: false },
					emphasis: { label: { show: true, textStyle: { color: "#fff" } } },
					itemStyle: { opacity: 0.95 },
				},
			],
		};
	});
</script>

{#if option}
	<EChartGL {option} height={320} />
{/if}
