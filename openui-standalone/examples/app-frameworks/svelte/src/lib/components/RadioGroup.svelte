<script lang="ts">
	import type { Snippet } from "svelte";

	type Choice =
		| string
		| { value: string; label: string; description?: string };

	let {
		props,
	}: {
		props: {
			value?: string;
			options?: Choice[];
			label?: string;
			variant?: string;
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	const choices = $derived(
		(props.options ?? []).map((o) =>
			typeof o === "string" ? { value: o, label: o } : o,
		),
	);

	// Local selection only, seeded from the spec's initial value.
	let selected = $state<string | undefined>(undefined);
	const current = $derived(selected ?? props.value ?? "");
</script>

<div>
	{#if props.label}
		<div class="mb-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
			{props.label}
		</div>
	{/if}

	{#if props.variant === "pills"}
		<div class="flex flex-wrap gap-1.5" role="radiogroup" aria-label={props.label}>
			{#each choices as c}
				<button
					type="button"
					role="radio"
					aria-checked={current === c.value}
					class="cursor-pointer rounded-full border px-3 py-1.5 text-sm font-medium transition-colors {current ===
					c.value
						? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
						: 'border-zinc-300 bg-white/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300 dark:hover:bg-zinc-700'}"
					onclick={() => (selected = c.value)}
				>
					{c.label}
				</button>
			{/each}
		</div>
	{:else if props.variant === "cards"}
		<div class="flex flex-col gap-2" role="radiogroup" aria-label={props.label}>
			{#each choices as c}
				<button
					type="button"
					role="radio"
					aria-checked={current === c.value}
					class="cursor-pointer rounded-xl border p-3 text-left shadow-sm backdrop-blur transition-colors {current ===
					c.value
						? 'border-zinc-900 bg-white ring-1 ring-zinc-900 dark:border-zinc-100 dark:bg-zinc-900/80 dark:ring-zinc-100'
						: 'border-zinc-200 bg-white/80 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-900/60 dark:hover:bg-zinc-800/70'}"
					onclick={() => (selected = c.value)}
				>
					<span class="flex items-center gap-2">
						<span
							class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border {current ===
							c.value
								? 'border-zinc-900 dark:border-zinc-100'
								: 'border-zinc-400 dark:border-zinc-500'}"
						>
							{#if current === c.value}
								<span class="h-2 w-2 rounded-full bg-zinc-900 dark:bg-zinc-100"></span>
							{/if}
						</span>
						<span class="text-sm font-medium text-zinc-900 dark:text-zinc-100">{c.label}</span>
					</span>
					{#if c.description}
						<span class="mt-1 block pl-6 text-sm text-zinc-500 dark:text-zinc-400">
							{c.description}
						</span>
					{/if}
				</button>
			{/each}
		</div>
	{:else}
		<div class="flex flex-col gap-1" role="radiogroup" aria-label={props.label}>
			{#each choices as c}
				<label
					class="flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60"
				>
					<input
						type="radio"
						class="mt-0.5 h-4 w-4 shrink-0 accent-zinc-900 dark:accent-zinc-100"
						checked={current === c.value}
						onchange={() => (selected = c.value)}
					/>
					<span>
						<span class="block text-sm text-zinc-800 dark:text-zinc-100">{c.label}</span>
						{#if c.description}
							<span class="block text-sm text-zinc-500 dark:text-zinc-400">{c.description}</span>
						{/if}
					</span>
				</label>
			{/each}
		</div>
	{/if}
</div>
