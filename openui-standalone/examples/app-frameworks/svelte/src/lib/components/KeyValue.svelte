<script lang="ts">
	type Fmt =
		| string
		| { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };

	let {
		props,
	}: {
		props: {
			label?: string;
			value?: number | string;
			format?: Fmt;
			previous?: number | null;
			goodWhen?: string;
		};
	} = $props();

	function fmt(v: number, f?: Fmt): string {
		const o = typeof f === "object" ? f : undefined;
		const type = o?.type ?? (typeof f === "string" ? f : "number");
		const num = (n: number, d = 0) =>
			n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
		const compact = (n: number) =>
			new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(n);
		switch (type) {
			case "compact":
				return compact(v);
			case "currency":
				return "$" + num(v);
			case "currency-compact":
				return "$" + compact(v);
			case "currency-precise":
				return "$" + num(v, o?.decimals ?? 2);
			case "percent":
				return num(v, o?.decimals ?? 1) + "%";
			case "ratio":
				return num(v * 100, o?.decimals ?? 1) + "%";
			case "multiplier":
				return num(v, o?.decimals ?? 1) + "x";
			case "duration":
				return v < 60 ? num(v, 1) + "s" : Math.floor(v / 60) + "m " + Math.round(v % 60) + "s";
			case "ms":
				return v >= 1000 ? num(v / 1000, 2) + " s" : num(v) + " ms";
			case "days":
				return num(v, o?.decimals ?? 1) + "d";
			default:
				return num(v, o?.decimals ?? 0);
		}
	}

	const change = $derived.by(() => {
		if (typeof props.value !== "number" || props.previous === null || props.previous === undefined)
			return null;
		if (props.previous === 0) return null;
		return ((props.value - props.previous) / Math.abs(props.previous)) * 100;
	});
	const changeGood = $derived.by(() => {
		if (change === null) return null;
		if (props.goodWhen === "neutral" || change === 0) return null;
		const up = change > 0;
		return props.goodWhen === "down" ? !up : up;
	});
</script>

<div
	class="flex items-baseline justify-between gap-3 border-b border-zinc-100 py-1.5 last:border-0 dark:border-zinc-800/60"
>
	<span class="text-sm text-zinc-500 dark:text-zinc-400">{props.label ?? ""}</span>
	<span class="flex items-baseline gap-2 whitespace-nowrap">
		<span class="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
			{typeof props.value === "number" ? fmt(props.value, props.format) : (props.value ?? "—")}
		</span>
		{#if change !== null}
			<span
				class="text-xs font-medium {changeGood === null
					? 'text-zinc-500 dark:text-zinc-400'
					: changeGood
						? 'text-emerald-600 dark:text-emerald-400'
						: 'text-red-600 dark:text-red-400'}"
			>
				{change > 0 ? "▲" : change < 0 ? "▼" : ""}{Math.abs(change).toFixed(1)}%
			</span>
		{/if}
	</span>
</div>
