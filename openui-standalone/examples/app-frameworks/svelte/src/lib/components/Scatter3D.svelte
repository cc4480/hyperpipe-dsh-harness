<script lang="ts">
	import EChartGL, { GL_AXIS, GL_GRID } from "./EChartGL.svelte";
	import { PALETTE } from "./EChart.svelte";

	let {
		props,
	}: {
		props: {
			points?: (number | null)[];
			xName?: string;
			yName?: string;
			zName?: string;
		};
	} = $props();

	const option = $derived.by(() => {
		const flat = props.points ?? [];
		const data: [number, number, number][] = [];
		for (let i = 0; i + 2 < flat.length; i += 3) {
			const [x, y, z] = [flat[i], flat[i + 1], flat[i + 2]];
			if (x == null || y == null || z == null) continue;
			data.push([x, y, z]);
		}
		if (!data.length) return null;
		return {
			tooltip: {},
			xAxis3D: { type: "value", name: props.xName ?? "x", ...GL_AXIS },
			yAxis3D: { type: "value", name: props.yName ?? "y", ...GL_AXIS },
			zAxis3D: { type: "value", name: props.zName ?? "z", ...GL_AXIS },
			grid3D: { ...GL_GRID, boxHeight: 110 },
			series: [
				{
					type: "scatter3D",
					data,
					symbolSize: 9,
					itemStyle: { color: PALETTE[0], opacity: 0.85 },
					emphasis: { itemStyle: { color: PALETTE[3] } },
				},
			],
		};
	});
</script>

{#if option}
	<EChartGL {option} height={320} />
{/if}
