<script lang="ts">
	import { Tween } from "svelte/motion";
	import { cubicOut } from "svelte/easing";

	type Fmt =
		| string
		| { type: string; currency?: string; decimals?: number; prefix?: string; suffix?: string };

	let {
		props,
	}: {
		props: {
			label?: string;
			value?: number | string | null;
			format?: Fmt;
			previous?: number | null;
			goodWhen?: string;
			hint?: string;
			tone?: string;
			trendValues?: (number | null)[];
			trendPrevious?: (number | null)[];
			target?: number;
			splitLabels?: string[];
			splitValues?: number[];
			states?: (string | null)[];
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
		if (change === null || props.goodWhen === "neutral" || change === 0) return null;
		return props.goodWhen === "down" ? change < 0 : change > 0;
	});

	const dotTones: Record<string, string> = {
		good: "bg-emerald-500",
		bad: "bg-red-500",
		warning: "bg-amber-500",
		info: "bg-sky-500",
		neutral: "bg-zinc-400",
	};
	const stateDots: Record<string, string> = {
		good: "bg-emerald-500",
		warning: "bg-amber-500",
		bad: "bg-red-500",
	};

	function spark(values: (number | null)[] | undefined): string {
		if (!values?.length) return "";
		const nums = values.filter((v): v is number => v !== null && v !== undefined);
		if (!nums.length) return "";
		const min = Math.min(...nums);
		const max = Math.max(...nums);
		const span = max - min || 1;
		const step = 100 / Math.max(1, values.length - 1);
		return values
			.map((v, i) =>
				v === null || v === undefined
					? ""
					: `${(i * step).toFixed(1)},${(26 - ((v - min) / span) * 22).toFixed(1)}`,
			)
			.filter(Boolean)
			.join(" ");
	}

	// Count-up: numeric values tween from 0 (or from the previous value on updates).
	const tweened = new Tween(0, { duration: 800, easing: cubicOut });
	$effect(() => {
		if (typeof props.value === "number") tweened.target = props.value;
	});

	const splitTotal = $derived((props.splitValues ?? []).reduce((a, b) => a + b, 0));
	const splitColors = ["bg-sky-500", "bg-emerald-500", "bg-amber-500"];
	const progressPct = $derived(
		props.target && typeof props.value === "number"
			? Math.max(0, Math.min(100, (props.value / props.target) * 100))
			: 0,
	);
</script>

<div
	data-spot
	class="oui-card flex h-full flex-col rounded-xl border border-zinc-200 bg-white/80 p-4 backdrop-blur dark:border-white/10 dark:bg-zinc-900/60"
>
	<div class="text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
		{props.label ?? ""}
	</div>
	<div class="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
		{#if typeof props.value === "string" && props.tone}
			<span class="h-2.5 w-2.5 shrink-0 translate-y-[-1px] rounded-full {dotTones[props.tone] ?? dotTones.neutral}"></span>
		{/if}
		<span class="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
			{props.value === null || props.value === undefined
				? "—"
				: typeof props.value === "number"
					? fmt(tweened.current, props.format)
					: props.value}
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
	</div>
	{#if props.hint}
		<div class="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{props.hint}</div>
	{/if}

	{#if props.trendValues?.length}
		<svg class="mt-2 h-8 w-full" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true">
			{#if props.trendPrevious?.length}
				<polyline
					points={spark(props.trendPrevious)}
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-dasharray="3 2"
					class="text-zinc-400 dark:text-zinc-500"
					vector-effect="non-scaling-stroke"
				/>
			{/if}
			<polyline
				points={spark(props.trendValues)}
				fill="none"
				stroke="currentColor"
				stroke-width="1.5"
				class="text-sky-500"
				vector-effect="non-scaling-stroke"
			/>
		</svg>
	{:else if props.target !== undefined && typeof props.value === "number"}
		<div class="mt-3">
			<div class="h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800">
				<div
					class="h-full rounded-full bg-sky-500 transition-[width] duration-700 ease-out"
					style="width: {progressPct}%"
				></div>
			</div>
			<div class="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
				of {fmt(props.target, props.format)} target
			</div>
		</div>
	{:else if props.splitValues?.length}
		<div class="mt-3">
			<div class="flex h-2 overflow-hidden rounded-full">
				{#each props.splitValues as v, i}
					<div
						class={splitColors[i % splitColors.length]}
						style="width: {splitTotal ? (v / splitTotal) * 100 : 0}%"
					></div>
				{/each}
			</div>
			<div class="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5">
				{#each props.splitLabels ?? [] as label, i}
					<span class="flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
						<span class="h-2 w-2 rounded-sm {splitColors[i % splitColors.length]}"></span>
						{label} · {fmt(props.splitValues?.[i] ?? 0, props.format)}
					</span>
				{/each}
			</div>
		</div>
	{:else if props.states?.length}
		<div class="mt-3 flex flex-wrap gap-1">
			{#each props.states as s}
				<span
					class="h-2.5 w-2.5 rounded-full {s ? (stateDots[s] ?? 'bg-zinc-300 dark:bg-zinc-700') : 'bg-zinc-300 dark:bg-zinc-700'}"
				></span>
			{/each}
		</div>
	{/if}
</div>
