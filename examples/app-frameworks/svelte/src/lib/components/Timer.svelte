<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: { seconds?: number; label?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	// Local countdown only: start, pause/resume and reset run in place.
	let left = $state<number | undefined>(undefined);
	let running = $state(false);
	let startedAt = $state<number | null>(null);

	const remaining = $derived(
		left ?? (Number.isFinite(props.seconds) ? Math.max(0, Math.floor(props.seconds ?? 0)) : 0),
	);
	const done = $derived(remaining === 0 && startedAt !== null);

	$effect(() => {
		if (!running) return;
		const id = setInterval(() => {
			const next = Math.max(0, remaining - 1);
			left = next;
			if (next === 0) running = false;
		}, 1000);
		return () => clearInterval(id);
	});

	function clock(s: number) {
		const h = Math.floor(s / 3600);
		const m = Math.floor((s % 3600) / 60);
		const sec = s % 60;
		const mm = h ? String(m).padStart(2, "0") : String(m);
		return `${h ? `${h}:` : ""}${mm}:${String(sec).padStart(2, "0")}`;
	}

	function toggle() {
		if (!running && startedAt === null) startedAt = remaining;
		running = !running;
	}
	function reset() {
		running = false;
		if (startedAt !== null) left = startedAt;
		startedAt = null;
	}
</script>

<div
	class="inline-flex items-center gap-3 rounded-xl border border-zinc-200 bg-white/80 px-3.5 py-2.5 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/60"
	role="timer"
	aria-label={props.label || "Timer"}
>
	<div class="flex items-baseline gap-2">
		{#if props.label}
			<span class="text-sm font-medium text-zinc-500 dark:text-zinc-400">{props.label}</span>
		{/if}
		<span
			class="text-xl font-semibold text-zinc-900 tabular-nums dark:text-zinc-50 {done
				? 'text-red-600 dark:text-red-400'
				: ''}"
		>
			{clock(remaining)}
		</span>
	</div>
	<div class="flex items-center gap-1.5">
		<button
			type="button"
			class="cursor-pointer rounded-lg bg-zinc-900 px-2.5 py-1 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
			disabled={remaining === 0}
			onclick={toggle}
		>
			{running ? "Pause" : startedAt === null || remaining === 0 ? "Start" : "Resume"}
		</button>
		<button
			type="button"
			class="cursor-pointer rounded-lg px-2.5 py-1 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
			disabled={startedAt === null}
			onclick={reset}
		>
			Reset
		</button>
	</div>
</div>
