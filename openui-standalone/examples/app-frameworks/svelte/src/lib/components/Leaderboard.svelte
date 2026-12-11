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
			goodWhen?: string;
			limit?: number;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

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

	const rows = $derived.by(() => {
		const items = (props.labels ?? []).map((label, i) => ({
			label,
			value: props.values[i] ?? 0,
			prev: props.previous?.[i],
		}));
		items.sort((a, b) => b.value - a.value);
		return props.limit ? items.slice(0, props.limit) : items;
	});
	const max = $derived(Math.max(...rows.map((r) => r.value), 0));

	function delta(r: { value: number; prev?: number }) {
		if (r.prev == null || r.prev === 0) return null;
		const d = ((r.value - r.prev) / Math.abs(r.prev)) * 100;
		const good = props.goodWhen === "down" ? d < 0 : props.goodWhen === "neutral" ? null : d > 0;
		return {
			text: (d >= 0 ? "▲ " : "▼ ") + Math.abs(d).toFixed(1) + "%",
			cls:
				good === null
					? "text-zinc-500 dark:text-zinc-400"
					: good
						? "text-emerald-600 dark:text-emerald-400"
						: "text-rose-600 dark:text-rose-400",
		};
	}
</script>

<div class="rounded-xl border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
	<div class="flex max-h-96 flex-col gap-2.5 overflow-y-auto pr-1">
		{#each rows as r, i}
			{@const d = delta(r)}
			<div>
				<div class="mb-0.5 flex items-baseline gap-2">
					<span class="w-6 shrink-0 text-right font-mono text-xs text-zinc-400">{i + 1}</span>
					<span class="min-w-0 flex-1 truncate text-sm text-zinc-700 dark:text-zinc-200">{r.label}</span>
					{#if d}<span class="text-xs font-medium {d.cls}">{d.text}</span>{/if}
					<span class="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-50">{fmt(r.value, props.format)}</span>
				</div>
				<div class="ml-8 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800/70">
					<div class="h-full rounded-full bg-sky-500" style="width:{max > 0 ? (r.value / max) * 100 : 0}%"></div>
				</div>
			</div>
		{/each}
	</div>
</div>
