<script module lang="ts">
	import * as echarts from "echarts/core";
	import { LineChart, BarChart, PieChart, ScatterChart, HeatmapChart, FunnelChart } from "echarts/charts";
	import {
		GridComponent,
		TooltipComponent,
		LegendComponent,
		VisualMapComponent,
		MarkLineComponent,
		MarkPointComponent,
		TitleComponent,
	} from "echarts/components";
	import { CanvasRenderer } from "echarts/renderers";

	echarts.use([
		LineChart,
		BarChart,
		PieChart,
		ScatterChart,
		HeatmapChart,
		FunnelChart,
		GridComponent,
		TooltipComponent,
		LegendComponent,
		VisualMapComponent,
		MarkLineComponent,
		MarkPointComponent,
		TitleComponent,
		CanvasRenderer,
	]);

	export const PALETTE = ["#38bdf8", "#a78bfa", "#34d399", "#fbbf24", "#fb7185", "#f472b6", "#94a3b8", "#2dd4bf"];

	let themeRegistered = false;
	export function ensureOuiTheme() {
		if (themeRegistered) return;
		themeRegistered = true;
		echarts.registerTheme("oui", {
			color: PALETTE,
			backgroundColor: "transparent",
			textStyle: { fontFamily: "inherit", color: "#d4d4d8" },
			title: { textStyle: { color: "#e4e4e7" }, subtextStyle: { color: "#a1a1aa" } },
			legend: { textStyle: { color: "#a1a1aa" }, inactiveColor: "#52525b" },
			tooltip: {
				backgroundColor: "rgba(24,24,27,0.95)",
				borderColor: "rgba(255,255,255,0.12)",
				textStyle: { color: "#e4e4e7" },
			},
			categoryAxis: {
				axisLine: { lineStyle: { color: "rgba(255,255,255,0.15)" } },
				axisTick: { lineStyle: { color: "rgba(255,255,255,0.15)" } },
				axisLabel: { color: "#a1a1aa" },
				splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } },
			},
			valueAxis: {
				axisLine: { lineStyle: { color: "rgba(255,255,255,0.15)" } },
				axisTick: { lineStyle: { color: "rgba(255,255,255,0.15)" } },
				axisLabel: { color: "#a1a1aa" },
				splitLine: { lineStyle: { color: "rgba(255,255,255,0.07)" } },
			},
		});
	}

	export function fmtVal(v: number, f?: string | { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string } | null): string {
		if (f == null) return v.toLocaleString("en-US", { maximumFractionDigits: 1 });
		const t = typeof f === "string" ? f : f.type;
		const sym = typeof f === "object" && f.currency && f.currency !== "USD" ? f.currency + " " : "$";
		const dec = typeof f === "object" && f.decimals != null ? f.decimals : undefined;
		switch (t) {
			case "compact":
				return v.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 });
			case "currency":
				return sym + v.toLocaleString("en-US", { maximumFractionDigits: 0 });
			case "currency-compact":
				return sym + v.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 });
			case "currency-precise":
				return sym + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
			case "percent":
				return v.toFixed(dec ?? 1) + "%";
			case "ratio":
				return (v * 100).toFixed(1) + "%";
			case "multiplier":
				return v.toFixed(2).replace(/\.?0+$/, "") + "x";
			case "ms":
				return v.toLocaleString("en-US", { maximumFractionDigits: 0 }) + "ms";
			case "duration":
				return v.toFixed(1) + "s";
			case "days":
				return v.toLocaleString("en-US", { maximumFractionDigits: 0 }) + "d";
			default:
				return v.toLocaleString("en-US", { maximumFractionDigits: dec ?? 1 });
		}
	}

	/** Vertical fade of a series color — used for area fills. Plain-object gradient (no extra imports). */
	export function areaGradient(hex: string) {
		return {
			type: "linear",
			x: 0,
			y: 0,
			x2: 0,
			y2: 1,
			colorStops: [
				{ offset: 0, color: hex + "59" },
				{ offset: 1, color: hex + "00" },
			],
		};
	}

	export { echarts };
</script>

<script lang="ts">
	let { option, height = 260, group }: { option: unknown; height?: number; group?: string } = $props();
	let el: HTMLDivElement;
	let chart: echarts.ECharts | undefined;

	$effect(() => {
		if (!el) return;
		ensureOuiTheme();
		chart ??= echarts.init(el, "oui");
		if (group && chart) {
			chart.group = group;
			(echarts as unknown as { connect?: (g: string) => void }).connect?.(group);
		}
		const ro = new ResizeObserver(() => chart?.resize());
		ro.observe(el);
		return () => {
			ro.disconnect();
			chart?.dispose();
			chart = undefined;
		};
	});

	$effect(() => {
		if (!chart || !option) return;
		const o = option as { series?: Record<string, unknown>[] };
		// Shared motion defaults + per-series stagger, unless the component set its own.
		// Bar/line/scatter series also get universalTransition, so a chart whose
		// type or data changes morphs into the new shape instead of snapping.
		if (Array.isArray(o.series)) {
			o.series = o.series.map((s, i) => {
				const withDelay = s.animationDelay == null ? { ...s, animationDelay: i * 90 } : s;
				if (
					["bar", "line", "scatter"].includes(String(withDelay.type)) &&
					withDelay.universalTransition == null
				) {
					return { ...withDelay, universalTransition: { enabled: true, divideShape: "clone" } };
				}
				return withDelay;
			});
		}
		chart.setOption(
			{ animationDuration: 650, animationEasing: "cubicOut", ...o } as never,
			{ notMerge: true },
		);
	});
</script>

<div bind:this={el} class="w-full" style="height: {height}px" role="img"></div>
