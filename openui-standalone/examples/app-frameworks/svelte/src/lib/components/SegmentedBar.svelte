<script lang="ts">
	import type { Snippet } from "svelte";

	type Fmt =
		| string
		| { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };

	let {
		props,
	}: {
		props: {
			labels: string[];
			values: number[];
			format?: Fmt;
			previous?: number[];
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	const PALETTE = ["#38bdf8", "#34d399", "#fbbf24", "#a78bfa", "#fb7185", "#22d3ee", "#fb923c", "#a3e635"];

	function fmt(v: number | null | undefined, f?: Fmt): string {
		if (v == null || Number.isNaN(v)) return "–";
		const o = typeof f === "object" && f ? f : { type: typeof f === "string" ? f : "number" };
		const dec = o.decimals;
		const trim = (n: number, d: number) =>
			n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: d });
		let s: string;
		switch (o.type) {
			case "compact":
				s = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v);
				break;
			case "currency":
				s = "$" + trim(v, dec ?? (Number.isInteger(v) ? 0 : 2));
				break;
			case "currency-compact":
				s = "$" + new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v);
				break;
			case "currency-precise":
				s = "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
				break;
			case "percent":
				s = trim(v, dec ?? 1) + "%";
				break;
			case "ratio":
				s = trim(v * 100, dec ?? 1) + "%";
				break;
			case "multiplier":
				s = trim(v, dec ?? 1) + "x";
				break;
			case "duration":
				s = v < 1 ? Math.round(v * 1000) + "ms" : v < 60 ? trim(v, 1) + "s" : Math.floor(v / 60) + "m " + Math.round(v % 60) + "s";
				break;
			case "ms":
				s = v < 1000 ? trim(v, 0) + " ms" : trim(v / 1000, 2) + " s";
				break;
			case "days":
				s = trim(v, dec ?? 1) + "d";
				break;
			default:
				s = trim(v, dec ?? 2);
		}
		return (o.prefix ?? "") + s + (o.suffix ?? "");
	}

	const parts = $derived.by(() => {
		const total = (props.values ?? []).reduce((a, b) => a + b, 0) || 1;
		const prevTotal = props.previous ? props.previous.reduce((a, b) => a + b, 0) || 1 : null;
		return (props.labels ?? []).map((label, i) => {
			const value = props.values[i] ?? 0;
			const share = (value / total) * 100;
			const prevShare =
				prevTotal != null && props.previous?.[i] != null ? (props.previous[i] / prevTotal) * 100 : undefined;
			return { label, value, share, prevShare, color: PALETTE[i % PALETTE.length] };
		});
	});
</script>

<div class="rounded-xl border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
	<div class="flex h-6 w-full overflow-hidden rounded-lg">
		{#each parts as p}
			<div class="h-full" style="width:{p.share}%;background:{p.color}" title="{p.label}: {fmt(p.value, props.format)} ({p.share.toFixed(1)}%)"></div>
		{/each}
	</div>
	<div class="mt-3 flex flex-col gap-1.5">
		{#each parts as p}
			<div class="flex items-baseline gap-2 text-sm">
				<span class="h-2.5 w-2.5 shrink-0 rounded-sm" style="background:{p.color}"></span>
				<span class="min-w-0 flex-1 truncate text-zinc-700 dark:text-zinc-200">{p.label}</span>
				{#if p.prevShare != null}
					{@const d = p.share - p.prevShare}
					<span class="text-xs {d >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}">{d >= 0 ? "+" : ""}{d.toFixed(1)} pts</span>
				{/if}
				<span class="font-mono text-xs text-zinc-500 dark:text-zinc-400">{p.share.toFixed(1)}%</span>
				<span class="font-mono font-semibold text-zinc-900 dark:text-zinc-50">{fmt(p.value, props.format)}</span>
			</div>
		{/each}
	</div>
</div>
