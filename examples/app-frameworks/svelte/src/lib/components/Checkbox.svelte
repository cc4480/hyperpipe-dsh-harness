<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		props,
	}: {
		props: {
			checked?: boolean;
			label?: string;
			lineThrough?: boolean;
			rules?: { required?: boolean };
		};
		renderNode: Snippet<[unknown]>;
	} = $props();

	let checked = $state(props.checked === true);
	let touched = $state(false);

	const required = $derived(props.rules?.required === true);
	const error = $derived(touched && required && !checked ? "This field is required." : undefined);
</script>

<span class="inline-flex flex-col gap-1">
	<label
		class="inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-700 select-none dark:text-zinc-200"
	>
		<input
			type="checkbox"
			bind:checked
			aria-required={required || undefined}
			aria-invalid={error ? true : undefined}
			onchange={() => (touched = true)}
			class="h-4 w-4 shrink-0 cursor-pointer accent-zinc-900 dark:accent-zinc-100"
		/>
		<span class:line-through={props.lineThrough && checked} class:opacity-60={props.lineThrough && checked}>
			{props.label ?? ""}{#if required}<span class="text-red-500" aria-hidden="true"> *</span>{/if}
		</span>
	</label>
	{#if error}
		<span class="text-xs text-red-600 dark:text-red-400" role="alert">⚠ {error}</span>
	{/if}
</span>
