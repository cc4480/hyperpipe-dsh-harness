<script lang="ts">
	import type { Snippet } from "svelte";

	// No map library: regions render as a tile grid (one tile per region,
	// intensity and size by value) beside the repo's ranked list.
	type FmtObj = { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };
	type Fmt = string | FmtObj;

	let {
		props,
	}: {
		props: {
			region?: string;
			labels?: string[];
			values?: number[];
			format?: Fmt;
			previous?: number[];
			goodWhen?: string;
			limit?: number;
			view?: string;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	function fmtVal(v: number, f?: Fmt): string {
		if (f == null) return v.toLocaleString("en-US", { maximumFractionDigits: 1 });
		const t = typeof f === "string" ? f : f.type;
		const sym = typeof f === "object" && f.currency && f.currency !== "USD" ? f.currency + " " : "$";
		switch (t) {
			case "compact":
				return v.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 2 });
			case "currency":
				return sym + v.toLocaleString("en-US", { maximumFractionDigits: 0 });
			case "currency-compact":
				return sym + v.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 2 });
			case "percent":
				return v.toFixed(1) + "%";
			case "ratio":
				return (v * 100).toFixed(1) + "%";
			default:
				return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
		}
	}

	// Local switch: counts or % of total.
	let view = $state(props.view ?? "count");

	const entries = $derived.by(() => {
		const list = (props.labels ?? []).map((label, i) => ({
			label,
			value: props.values?.[i] ?? 0,
			prev: props.previous?.[i],
		}));
		list.sort((a, b) => b.value - a.value);
		return props.limit ? list.slice(0, props.limit) : list;
	});
	const total = $derived((props.values ?? []).reduce((a, b) => a + b, 0) || 1);
	const max = $derived(Math.max(1, ...entries.map((e) => e.value)));

	function shown(e: { value: number }): string {
		return view === "total" ? ((e.value / total) * 100).toFixed(1) + "%" : fmtVal(e.value, props.format);
	}

	function delta(e: { value: number; prev?: number }): { text: string; cls: string } | null {
		if (e.prev == null || !e.prev) return null;
		const d = ((e.value - e.prev) / e.prev) * 100;
		const good = props.goodWhen === "down" ? d < 0 : props.goodWhen === "neutral" ? null : d > 0;
		return {
			text: `${d >= 0 ? "+" : ""}${d.toFixed(1)}%`,
			cls: good == null ? "text-zinc-400" : good ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400",
		};
	}
</script>

<div class="rounded-xl border border-zinc-200 bg-white/80 p-4 backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
	<div class="mb-3 flex items-center justify-between">
		<span class="text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
			{props.region === "us" ? "United States" : "World"}
		</span>
		<div class="inline-flex rounded-md border border-zinc-300 p-0.5 text-xs dark:border-zinc-700">
			<button class="cursor-pointer rounded px-2 py-0.5 {view === 'count' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900' : 'text-zinc-500 dark:text-zinc-400'}" onclick={() => (view = "count")}>Count</button>
			<button class="cursor-pointer rounded px-2 py-0.5 {view === 'total' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900' : 'text-zinc-500 dark:text-zinc-400'}" onclick={() => (view = "total")}>% of total</button>
		</div>
	</div>
	<div class="flex flex-col gap-4 lg:flex-row">
		<div class="flex flex-1 flex-wrap content-start gap-1.5">
			{#each entries as e}
				{@const a = e.value / max}
				<div
					class="flex flex-col items-center justify-center rounded-lg border border-sky-600/20 px-1 text-center"
					style="width: {52 + a * 30}px; height: {52 + a * 30}px; background: rgba(14, 165, 233, ${(0.12 + a * 0.68).toFixed(2)}); color: {a > 0.55 ? '#fff' : ''}"
					title="{e.label}: {fmtVal(e.value, props.format)}"
				>
					<span class="max-w-full truncate text-[10px] leading-tight font-semibold">{e.label}</span>
					<span class="text-[10px] opacity-80">{shown(e)}</span>
				</div>
			{/each}
		</div>
		<div class="flex w-full flex-col gap-1.5 lg:w-72">
			{#each entries as e, i}
				<div class="flex items-center gap-2 text-sm">
					<span class="w-5 text-right text-xs text-zinc-400">{i + 1}</span>
					<span class="w-28 truncate font-medium text-zinc-700 dark:text-zinc-200">{e.label}</span>
					<span class="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
						<span class="block h-full rounded-full bg-sky-500" style="width: {(e.value / max) * 100}%"></span>
					</span>
					<span class="font-semibold text-zinc-800 tabular-nums dark:text-zinc-100">{shown(e)}</span>
					{#if delta(e)}<span class="text-xs font-medium tabular-nums {delta(e)!.cls}">{delta(e)!.text}</span>{/if}
				</div>
			{/each}
		</div>
	</div>
</div>
