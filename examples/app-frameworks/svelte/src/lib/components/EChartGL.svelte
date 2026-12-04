<script module lang="ts">
	import { echarts } from "./EChart.svelte";

	// echarts-gl is heavy (~640 kB) and only a few components need WebGL, so
	// it loads lazily the first time a 3D component mounts, and never for
	// ordinary dashboards.
	let glReady: Promise<void> | null = null;
	export function ensureGL(): Promise<void> {
		glReady ??= (async () => {
			const [charts, comps] = await Promise.all([
				import("echarts-gl/charts"),
				import("echarts-gl/components"),
			]);
			echarts.use([
				charts.Bar3DChart,
				charts.Scatter3DChart,
				charts.SurfaceChart,
				comps.Grid3DComponent,
			]);
		})();
		return glReady;
	}

	export const GL_AXIS = {
		axisLabel: { color: "#a1a1aa" },
		axisLine: { lineStyle: { color: "rgba(255,255,255,0.25)" } },
		splitLine: { lineStyle: { color: "rgba(255,255,255,0.08)" } },
	};
	export const GL_GRID = {
		boxWidth: 220,
		boxDepth: 140,
		environment: "#101014",
		viewControl: { alpha: 22, beta: 32, distance: 250, autoRotate: true, autoRotateSpeed: 3.5 },
		light: { main: { intensity: 1.15, shadow: true }, ambient: { intensity: 0.5 } },
	};
</script>

<script lang="ts">
	let { option, height = 320 }: { option: unknown; height?: number } = $props();
	let el: HTMLDivElement;
	let chart: echarts.ECharts | undefined;
	let failed = $state(false);

	$effect(() => {
		if (!el) return;
		let disposed = false;
		ensureGL()
			.then(() => {
				if (disposed || !el) return;
				chart ??= echarts.init(el);
				const ro = new ResizeObserver(() => chart?.resize());
				ro.observe(el);
				chart.setOption(
					{ animationDuration: 800, animationEasing: "cubicOut", ...(option as object) } as never,
					{ notMerge: true },
				);
				cleanupRO = () => ro.disconnect();
			})
			.catch(() => {
				failed = true;
			});
		let cleanupRO: (() => void) | undefined;
		return () => {
			disposed = true;
			cleanupRO?.();
			chart?.dispose();
			chart = undefined;
		};
	});
</script>

{#if failed}
	<div class="flex items-center justify-center text-sm text-zinc-500" style="height: {height}px">
		3D view unavailable on this device.
	</div>
{:else}
	<div bind:this={el} class="w-full" style="height: {height}px" role="img"></div>
{/if}
