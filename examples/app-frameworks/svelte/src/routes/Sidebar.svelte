<script lang="ts">
	export interface SavedItem {
		id: string;
		title: string;
		ts: number;
	}
	export interface Pack {
		title: string;
		blurb: string;
		prompt: string;
	}

	interface Props {
		packs: Pack[];
		saved: SavedItem[];
		onStarter: (prompt: string) => void;
		onOpenSaved: (id: string) => void;
		onDeleteSaved: (id: string) => void;
		onNewChat: () => void;
	}

	let { packs, saved, onStarter, onOpenSaved, onDeleteSaved, onNewChat }: Props = $props();
</script>

<aside
	class="hidden w-72 shrink-0 flex-col gap-5 overflow-y-auto border-r border-zinc-200 bg-white/70 p-4 backdrop-blur lg:flex dark:border-zinc-800 dark:bg-zinc-900/70"
>
	<button
		type="button"
		onclick={onNewChat}
		class="w-full rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-700 cursor-pointer"
	>
		+ New dashboard
	</button>

	<div>
		<div class="mb-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
			Start from a job
		</div>
		<div class="flex flex-col gap-1.5">
			{#each packs as pack}
				<button
					type="button"
					onclick={() => onStarter(pack.prompt)}
					class="rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-left transition-colors hover:border-violet-300 hover:bg-violet-50 cursor-pointer dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-violet-800 dark:hover:bg-violet-950/30"
				>
					<div class="text-sm font-medium text-zinc-800 dark:text-zinc-100">{pack.title}</div>
					<div class="text-xs text-zinc-500 dark:text-zinc-400">{pack.blurb}</div>
				</button>
			{/each}
		</div>
		<p class="mt-2 px-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
			Have your own numbers? Use the paperclip under the message box to attach a CSV — the
			dashboard is built from your data only.
		</p>
	</div>

	{#if saved.length}
		<div>
			<div class="mb-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
				Saved dashboards
			</div>
			<div class="flex flex-col gap-1">
				{#each saved as item}
					<div
						class="group flex items-center gap-1 rounded-lg px-2 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800"
					>
						<button
							type="button"
							onclick={() => onOpenSaved(item.id)}
							class="min-w-0 flex-1 text-left cursor-pointer"
						>
							<div class="truncate text-sm text-zinc-700 dark:text-zinc-200">{item.title}</div>
							<div class="text-[11px] text-zinc-400">
								{new Date(item.ts).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
							</div>
						</button>
						<button
							type="button"
							onclick={() => onDeleteSaved(item.id)}
							class="shrink-0 rounded px-1 text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100 hover:text-zinc-600 cursor-pointer dark:hover:text-zinc-200"
							aria-label="Remove from list"
						>
							×
						</button>
					</div>
				{/each}
			</div>
		</div>
	{/if}
</aside>
