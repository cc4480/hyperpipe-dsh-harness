<script lang="ts">
	let { props }: { props: { values?: (number | null)[]; previous?: (number | null)[] } } = $props();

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
					: `${(i * step).toFixed(1)},${(30 - ((v - min) / span) * 26).toFixed(1)}`,
			)
			.filter(Boolean)
			.join(" ");
	}
</script>

<svg class="h-9 w-full max-w-56" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
	{#if props.previous?.length}
		<polyline
			points={spark(props.previous)}
			fill="none"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-dasharray="3 2"
			class="text-zinc-400 dark:text-zinc-500"
			vector-effect="non-scaling-stroke"
		/>
	{/if}
	<polyline
		points={spark(props.values)}
		fill="none"
		stroke="currentColor"
		stroke-width="1.5"
		class="text-sky-500"
		vector-effect="non-scaling-stroke"
	/>
</svg>
