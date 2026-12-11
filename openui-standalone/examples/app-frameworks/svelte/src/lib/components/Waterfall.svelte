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
			endLabel?: string;
			goodWhen?: string;
			subtotals?: string[];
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

	type Step = { label: string; from: number; to: number; kind: "total" | "change" | "subtotal" };
	const steps = $derived.by((): Step[] => {
		const out: Step[] = [];
		const subs = new Set(props.subtotals ?? []);
		let run = 0;
		(props.labels ?? []).forEach((label, i) => {
			const v = props.values[i] ?? 0;
			if (i === 0) {
				run = v;
				out.push({ label, from: 0, to: v, kind: "total" });
			} else if (subs.has(label)) {
				out.push({ label, from: 0, to: run, kind: "subtotal" });
			} else {
				const from = run;
				run += v;
				out.push({ label, from, to: run, kind: "change" });
			}
		});
		out.push({ label: props.endLabel ?? "Total", from: 0, to: run, kind: "total" });
		return out;
	});
	const finalTotal = $derived(steps.length ? steps[steps.length - 1].to : 0);

	const W = 640;
	const H = 272;
	const PADT = 24;
	const PADB = 30;
	const lo = $derived(Math.min(0, ...steps.flatMap((s) => [s.from, s.to])));
	const hi = $derived(Math.max(0, ...steps.flatMap((s) => [s.from, s.to])));
	const y = (v: number) => PADT + (1 - (v - lo) / (hi - lo || 1)) * (H - PADT - PADB);
	const colW = $derived(steps.length ? W / steps.length : W);
	const barW = $derived(Math.min(52, colW * 0.62));

	function color(s: Step): string {
		if (s.kind !== "change") return "#38bdf8";
		const up = s.to > s.from;
		if (props.goodWhen === "neutral") return "#38bdf8";
		const good = props.goodWhen === "down" ? !up : up;
		return good ? "#34d399" : "#fb7185";
	}
	const displayValue = (s: Step) => (s.kind === "change" ? s.to - s.from : s.to);
</script>

<div class="rounded-xl border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
	<svg viewBox="0 0 {W} {H}" class="w-full">
		<line x1="0" x2={W} y1={y(0)} y2={y(0)} stroke="currentColor" class="text-zinc-300 dark:text-zinc-700" />
		{#each steps as s, i}
			{@const cx = i * colW + colW / 2}
			<rect
				x={cx - barW / 2}
				y={y(Math.max(s.from, s.to))}
				width={barW}
				height={Math.max(1.5, Math.abs(y(s.from) - y(s.to)))}
				rx="2.5"
				fill={color(s)}
			/>
			{#if i < steps.length - 1}
				<line
					x1={cx + barW / 2}
					x2={cx + colW - barW / 2}
					y1={y(s.to)}
					y2={y(s.to)}
					stroke="currentColor"
					stroke-dasharray="3 3"
					class="text-zinc-400 dark:text-zinc-500"
				/>
			{/if}
			<text x={cx} y={y(Math.max(s.from, s.to)) - 6} text-anchor="middle" font-size="10.5" font-weight="600" class="fill-zinc-700 dark:fill-zinc-200">
				{s.kind === "change" && displayValue(s) > 0 ? "+" : ""}{fmt(displayValue(s), props.format)}
			</text>
			<text x={cx} y={H - 14} text-anchor="middle" font-size="10" class="fill-zinc-500 dark:fill-zinc-400">
				{s.label.length > 13 ? s.label.slice(0, 12) + "…" : s.label}
			</text>
		{/each}
	</svg>
	<div class="text-right font-mono text-xs text-zinc-500 dark:text-zinc-400">
		{props.endLabel ?? "Total"}: <span class="font-semibold text-zinc-800 dark:text-zinc-100">{fmt(finalTotal, props.format)}</span>
	</div>
</div>
