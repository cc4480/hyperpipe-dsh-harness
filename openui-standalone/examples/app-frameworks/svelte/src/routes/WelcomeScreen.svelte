<script lang="ts">
	import type { Pack } from "./Sidebar.svelte";

	interface Props {
		packs: Pack[];
		onSend: (text: string) => void;
	}

	let { packs, onSend }: Props = $props();

	// One glyph per starter, in the same order as the packs.
	const icons = [
		// pipeline
		"M3 17l4-4 3 3 5-6 4 3M4 20h16",
		// incident
		"M12 9v4m0 4h.01M10.3 3.9 2.4 17a1.6 1.6 0 0 0 1.4 2.4h16.4a1.6 1.6 0 0 0 1.4-2.4L13.7 3.9a1.6 1.6 0 0 0-2.8 0Z",
		// cash flow
		"M3 7h18v10H3zM3 11h18M7 15h2",
		// inventory
		"M4 8 12 4l8 4v8l-8 4-8-4V8Zm8 4 8-4m-8 4-8-4m8 4v8",
		// team
		"M16 19v-1.5A3.5 3.5 0 0 0 12.5 14h-5A3.5 3.5 0 0 0 4 17.5V19M10 10.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM20 19v-1.5a3.5 3.5 0 0 0-2.6-3.4M16 4.6a3 3 0 0 1 0 5.8",
		// budget
		"M12 3v18M16.5 7.2c-.8-1-2.2-1.7-4.5-1.7-2.5 0-4 1.2-4 3 0 4 9 1.8 9 6 0 1.9-1.6 3.3-4.5 3.3-2.2 0-3.8-.7-4.7-1.9",
	];
</script>

<div class="oui-welcome flex h-full items-center justify-center px-4 py-10">
	<div class="w-full max-w-4xl">
		<div class="mb-9 text-center">
			<div class="oui-eyebrow mb-4">
				<span class="oui-live-dot"></span>
				Live components · streamed, not screenshotted
			</div>
			<h2 class="text-balance text-3xl font-semibold tracking-tight text-zinc-50 sm:text-[2.6rem] sm:leading-[1.1]">
				Build a dashboard<br class="hidden sm:block" />
				<span class="oui-gradient-text">from a sentence.</span>
			</h2>
			<p class="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
				Describe a dashboard, tracker or report. It renders as a real interface — filters,
				charts, tables and every number traced back to its source.
			</p>
		</div>

		<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
			{#each packs as pack, i}
				<button
					type="button"
					class="oui-pack group text-left"
					onclick={() => onSend(pack.prompt)}
				>
					<div class="flex items-start gap-3">
						<span class="oui-pack-icon">
							<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none">
								<path
									d={icons[i % icons.length]}
									stroke="currentColor"
									stroke-width="1.6"
									stroke-linecap="round"
									stroke-linejoin="round"
								/>
							</svg>
						</span>
						<span class="min-w-0">
							<span class="block text-[13px] font-semibold text-zinc-100">{pack.title}</span>
							<span class="mt-0.5 block text-[11.5px] leading-relaxed text-zinc-500">{pack.blurb}</span>
						</span>
						<svg class="ml-auto mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-600 transition-all group-hover:translate-x-0.5 group-hover:text-violet-300" viewBox="0 0 24 24" fill="none">
							<path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</div>
				</button>
			{/each}
		</div>

		<div class="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-zinc-500">
			<span class="inline-flex items-center gap-1.5">
				<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
					<path d="M21.4 11.6 12.7 20A4.5 4.5 0 0 1 6.3 13.6l8.7-8.4a3 3 0 0 1 4.2 4.3l-8.6 8.4a1.5 1.5 0 0 1-2.1-2.1l7.9-7.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
				Attach a CSV under the message box
			</span>
			<span class="inline-flex items-center gap-1.5">
				<kbd class="oui-kbd">↵</kbd> to send
				<span class="text-zinc-700">·</span>
				<kbd class="oui-kbd">⇧ ↵</kbd> for a new line
			</span>
		</div>
	</div>
</div>
