<script lang="ts">
	type Fmt =
		| string
		| { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };

	let {
		props,
	}: {
		props: {
			label?: string;
			value?: number;
			target?: number;
			format?: Fmt;
			pace?: number;
			goodWhen?: string;
			previous?: number;
		};
	} = $props();

	function fmt(v: number | null | undefined, f?: Fmt): string {
		if (v === null || v === undefined || Number.isNaN(v)) return "—";
		const o = typeof f === "object" ? f : undefined;
		const type = o?.type ?? (typeof f === "string" ? f : "number");
		const cur = o?.currency ?? "USD";
		const dec = o?.decimals;
		const num = (n: number, d = 0) =>
			n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
		const compact = (n: number) =>
			new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(n);
		let out: string;
		switch (type) {
			case "compact":
				out = compact(v);
				break;
			case "currency":
				out = "$" + num(v);
				break;
			case "currency-compact":
				out = "$" + compact(v);
				break;
			case "currency-precise":
				out = "$" + num(v, dec ?? 2);
				break;
			case "percent":
				out = num(v, dec ?? 1) + "%";
				break;
			case "ratio":
				out = num(v * 100, dec ?? 1) + "%";
				break;
			case "multiplier":
				out = num(v, dec ?? 1) + "x";
				break;
			case "duration": {
				if (v < 1) out = Math.round(v * 1000) + "ms";
				else if (v < 60) out = num(v, 1) + "s";
				else out = Math.floor(v / 60) + "m " + Math.round(v % 60) + "s";
				break;
			}
			case "ms":
				out = v >= 1000 ? num(v / 1000, 2) + " s" : num(v) + " ms";
				break;
			case "days":
				out = num(v, dec ?? 1) + "d";
				break;
			default:
				out = num(v, dec ?? 0);
		}
		if (cur !== "USD" && type.startsWith("currency")) out = out.replace("$", cur + " ");
		return (o?.prefix ?? "") + out + (o?.suffix ?? "");
	}

	const ratio = $derived(
		props.target && props.target !== 0 ? (props.value ?? 0) / props.target : 0,
	);
	const fillPct = $derived(Math.max(0, Math.min(100, ratio * 100)));
	const over = $derived(ratio > 1);
	// Ahead of pace is good unless lower is better (goodWhen "down": target is a ceiling).
	const ahead = $derived(props.pace === undefined ? ratio >= 1 : ratio >= props.pace);
	const good = $derived(props.goodWhen === "down" ? !ahead || ratio <= 1 : ahead);
	const barTone = $derived(
		props.goodWhen === "down" && ratio > 1
			? "bg-red-500"
			: good
				? "bg-emerald-500"
				: "bg-amber-500",
	);
</script>

<div class="py-1.5">
	<div class="flex items-baseline justify-between gap-2">
		<span class="text-sm text-zinc-600 dark:text-zinc-300">{props.label ?? ""}</span>
		<span class="text-sm whitespace-nowrap text-zinc-500 dark:text-zinc-400">
			<span class="font-semibold text-zinc-900 dark:text-zinc-50">{fmt(props.value, props.format)}</span>
			/ {fmt(props.target, props.format)}
		</span>
	</div>
	<div class="relative mt-1.5 h-2 rounded-full bg-zinc-200 dark:bg-zinc-800">
		<div class="h-full rounded-full {barTone}" style="width: {fillPct}%"></div>
		{#if props.pace !== undefined}
			<div
				class="absolute top-[-3px] h-[14px] w-[2px] bg-zinc-500 dark:bg-zinc-300"
				style="left: calc({Math.min(100, Math.max(0, props.pace * 100))}% - 1px)"
				title="Pace"
			></div>
		{/if}
		{#if props.previous !== undefined && props.target}
			<div
				class="absolute top-[-2px] h-[12px] w-[3px] rounded bg-zinc-400 dark:bg-zinc-500"
				style="left: calc({Math.min(100, Math.max(0, (props.previous / props.target) * 100))}% - 1px)"
				title="Previous period"
			></div>
		{/if}
		{#if over}
			<div class="absolute top-[-3px] right-0 h-[14px] w-[2px] bg-zinc-700 dark:bg-zinc-200"></div>
		{/if}
	</div>
	{#if over}
		<div class="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
			{fmt((props.value ?? 0) - (props.target ?? 0), props.format)} past target
		</div>
	{/if}
</div>
