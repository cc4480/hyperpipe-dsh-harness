<script lang="ts">
	import type { Snippet } from "svelte";
	import EChart, { PALETTE, fmtVal } from "./EChart.svelte";

	type Series = {
		name: string;
		values: (number | null)[];
		previous?: (number | null)[] | null;
		mark?: string | null;
	};
	type Fmt = string | { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };

	let {
		props,
	}: {
		props: {
			labels: string[];
			series: Series[];
			type?: string;
			format?: Fmt;
			columns?: number;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	const labels = $derived(props.labels ?? []);
	const series = $derived(props.series ?? []);
	const cols = $derived(props.columns ?? (series.length <= 2 ? 2 : series.length <= 4 ? 2 : 3));

	function panelOption(s: Series, si: number) {
		const color = PALETTE[si % PALETTE.length];
		const mark = s.mark ?? props.type ?? "area";
		const out: Record<string, unknown>[] = [
			{
				name: s.name,
				type: mark === "bar" ? "bar" : "line",
				data: s.values,
				smooth: true,
				symbol: "none",
				connectNulls: true,
				lineStyle: { width: 1.5, color },
				itemStyle: { color },
				areaStyle: mark === "area" ? { color, opacity: 0.2 } : undefined,
			},
		];
		if (s.previous?.length) {
			out.push({
				name: s.name + " prev",
				type: "line",
				data: s.previous,
				smooth: true,
				symbol: "none",
				connectNulls: true,
				lineStyle: { width: 1, type: "dashed", color: "#71717a" },
				itemStyle: { color: "#71717a" },
			});
		}
		return {
			animationDuration: 400,
			grid: { left: 2, right: 2, top: 6, bottom: 2, containLabel: true },
			xAxis: { type: "category", data: labels, show: false },
			yAxis: {
				type: "value",
				scale: true,
				axisLabel: { fontSize: 9, color: "#71717a", formatter: (v: number) => fmtVal(v, props.format) },
				splitLine: { lineStyle: { color: "rgba(255,255,255,0.06)" } },
			},
			tooltip: {
				trigger: "axis",
				valueFormatter: (v: unknown) => (typeof v === "number" ? fmtVal(v, props.format) : String(v ?? "–")),
			},
			series: out,
		};
	}

	function lastVal(s: Series): number | null {
		for (let i = s.values.length - 1; i >= 0; i--) if (s.values[i] != null) return s.values[i];
		return null;
	}
	function delta(s: Series): { text: string; cls: string } | null {
		const cur = lastVal(s);
		if (cur == null || !s.previous?.length) return null;
		let prev: number | null = null;
		for (let i = s.previous.length - 1; i >= 0; i--)
			if (s.previous[i] != null) {
				prev = s.previous[i];
				break;
			}
		if (prev == null || prev === 0) return null;
		const d = ((cur - prev) / Math.abs(prev)) * 100;
		return {
			text: `${d > 0 ? "▲" : d < 0 ? "▼" : ""}${Math.abs(d).toFixed(1)}%`,
			cls: d > 0 ? "text-emerald-600 dark:text-emerald-400" : d < 0 ? "text-red-600 dark:text-red-400" : "text-zinc-500",
		};
	}
</script>

<div class="grid gap-3" style="grid-template-columns: repeat({cols}, minmax(0, 1fr))">
	{#each series as s, si}
		{@const lv = lastVal(s)}
		{@const d = delta(s)}
		<div class="min-w-0 rounded-lg border border-zinc-200/70 p-2 dark:border-white/5">
			<div class="flex items-baseline justify-between gap-2">
				<span class="min-w-0 truncate text-xs font-medium text-zinc-500 dark:text-zinc-400">{s.name}</span>
				<span class="flex shrink-0 items-baseline gap-1.5">
					<span class="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-50">{lv != null ? fmtVal(lv, props.format) : "—"}</span>
					{#if d}<span class="text-[11px] font-medium {d.cls}">{d.text}</span>{/if}
				</span>
			</div>
			<EChart option={panelOption(s, si)} height={92} />
		</div>
	{/each}
</div>
