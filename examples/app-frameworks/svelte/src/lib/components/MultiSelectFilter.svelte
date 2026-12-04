<script lang="ts">
	import type { Snippet } from "svelte";

	type Opt = { value: string; label?: string };

	let {
		props,
	}: {
		props: { value?: string[]; options?: Opt[]; label?: string };
		renderNode: Snippet<[unknown]>;
	} = $props();

	// Local state only: [] means all. Starts from the value prop.
	let selected = $state<string[]>([...(props.value ?? [])]);
	let open = $state(false);

	const summary = $derived.by(() => {
		if (!selected.length) return "All";
		const names = (props.options ?? [])
			.filter((o) => selected.includes(o.value))
			.map((o) => o.label ?? o.value);
		return names.length <= 2 ? names.join(", ") : `${selected.length} selected`;
	});

	function toggle(v: string) {
		selected = selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v];
	}
</script>

<div class="relative inline-block">
	<button
		class="flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 bg-white/80 px-2.5 py-1.5 text-sm text-zinc-700 backdrop-blur dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200"
		onclick={() => (open = !open)}
	>
		{#if props.label}<span class="text-zinc-500 dark:text-zinc-400">{props.label}:</span>{/if}
		<span class="font-medium">{summary}</span>
		<span class="text-xs text-zinc-400">{open ? "▲" : "▼"}</span>
	</button>
	{#if open}
		<div class="absolute left-0 z-30 mt-1.5 w-56 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg dark:border-white/10 dark:bg-zinc-900">
			{#each props.options ?? [] as opt}
				<label class="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800">
					<input
						type="checkbox"
						class="h-4 w-4 accent-zinc-900 dark:accent-zinc-100"
						checked={selected.includes(opt.value)}
						onchange={() => toggle(opt.value)}
					/>
					{opt.label ?? opt.value}
				</label>
			{/each}
			<div class="flex items-center justify-between border-t border-zinc-100 px-2 pt-1.5 dark:border-zinc-800">
				<button class="cursor-pointer text-xs text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100" onclick={() => (selected = [])}>
					Clear (all)
				</button>
				<button class="cursor-pointer text-xs font-medium text-zinc-700 dark:text-zinc-200" onclick={() => (open = false)}>Done</button>
			</div>
		</div>
	{/if}
</div>
