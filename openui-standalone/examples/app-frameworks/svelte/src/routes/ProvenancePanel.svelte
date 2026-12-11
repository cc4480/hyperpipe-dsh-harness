<script lang="ts">
	interface Entry {
		label: string;
		shown: number;
		computed: number;
		derivation: string;
	}
	let {
		data,
	}: {
		data: {
			rows?: number;
			entries?: Entry[];
			corrections?: string[];
			insights?: string[];
			race?: { a: number; b: number; winner: string } | null;
			edit?: { changed: { name: string; before: number; after: number }[]; unchangedCalls: number } | null;
		};
	} = $props();

	const entries = data?.entries ?? [];
	const corrections = data?.corrections ?? [];
	const insights = data?.insights ?? [];
	const race = data?.race ?? null;
	const edit = data?.edit ?? null;
	const fmt = (n: number) =>
		Number.isInteger(n) ? n.toLocaleString("en-US") : (Math.round(n * 100) / 100).toLocaleString("en-US");
	let open = $state(false);
</script>

{#if entries.length || corrections.length || insights.length || race || edit}
	<div class="mt-1 rounded-xl border border-emerald-500/25 bg-emerald-500/5 text-sm dark:bg-emerald-400/5">
		<button
			type="button"
			class="flex w-full items-center gap-2 px-3 py-2 text-left"
			onclick={() => (open = !open)}
		>
			<svg class="h-4 w-4 shrink-0 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m5.6 2c0 5-3.9 9.7-8.6 11-4.7-1.3-8.6-6-8.6-11V5.6L12 3l8.6 2.6V12z" />
			</svg>
			<span class="font-medium text-emerald-700 dark:text-emerald-300">
				Verified against your data
			</span>
			<span class="text-zinc-500 dark:text-zinc-400">
				— {entries.length} figure{entries.length === 1 ? "" : "s"} traced to {data?.rows ?? 0} rows
				{#if corrections.length}· {corrections.length} corrected before delivery{/if}
			</span>
			<span class="ml-auto text-zinc-400">{open ? "▾" : "▸"}</span>
		</button>
		{#if open}
			<div class="space-y-3 px-3 pb-3">
				{#if edit}
					<p class="text-[13px] text-zinc-500 dark:text-zinc-400">
						Surgical edit — {#if edit.changed.length}changed: {edit.changed.map((c) => `${c.name} ${c.before}→${c.after}`).join(", ")} · {/if}{edit.unchangedCalls} other component call{edit.unchangedCalls === 1 ? "" : "s"} untouched.
					</p>
				{/if}
				{#if race}
					<p class="text-[13px] text-zinc-500 dark:text-zinc-400">
						Best of 2 drafts — the checker scored them {race.a} vs {race.b} issue{race.a === 1 && race.b === 1 ? "" : "s"} and delivered draft {race.winner}, the cleaner one.
					</p>
				{/if}
				{#if insights.length}
					<div>
						<div class="mb-1 text-[13px] font-medium text-zinc-600 dark:text-zinc-300">
							What stands out in this data
						</div>
						<ul class="list-inside list-disc space-y-0.5 text-[13px] text-zinc-500 dark:text-zinc-400">
							{#each insights as s}
								<li>{s}</li>
							{/each}
						</ul>
					</div>
				{/if}
				{#if entries.length}
					<table class="w-full text-left text-[13px]">
						<thead>
							<tr class="text-zinc-500 dark:text-zinc-400">
								<th class="py-1 pr-2 font-medium">Figure</th>
								<th class="py-1 pr-2 font-medium">Value</th>
								<th class="py-1 font-medium">How the data produces it</th>
							</tr>
						</thead>
						<tbody>
							{#each entries as e}
								<tr class="border-t border-zinc-200/70 dark:border-white/10">
									<td class="py-1 pr-2 font-medium">{e.label}</td>
									<td class="py-1 pr-2 tabular-nums">{fmt(e.shown)}</td>
									<td class="py-1 text-zinc-500 dark:text-zinc-400">{e.derivation} = {fmt(e.computed)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				{/if}
				{#if corrections.length}
					<div>
						<div class="mb-1 text-[13px] font-medium text-zinc-600 dark:text-zinc-300">
							Corrected by the checker before you saw it
						</div>
						<ul class="list-inside list-disc space-y-0.5 text-[13px] text-zinc-500 dark:text-zinc-400">
							{#each corrections as c}
								<li>{c}</li>
							{/each}
						</ul>
					</div>
				{/if}
			</div>
		{/if}
	</div>
{/if}
