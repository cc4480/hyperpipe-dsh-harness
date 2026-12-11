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
		laneStatus?: Record<string, string>;
	}

	let { packs, saved, onStarter, onOpenSaved, onDeleteSaved, onNewChat, laneStatus = {} }: Props = $props();

	const icons = [
		"M3 17l4-4 3 3 5-6 4 3M4 20h16",
		"M12 9v4m0 4h.01M10.3 3.9 2.4 17a1.6 1.6 0 0 0 1.4 2.4h16.4a1.6 1.6 0 0 0 1.4-2.4L13.7 3.9a1.6 1.6 0 0 0-2.8 0Z",
		"M3 7h18v10H3zM3 11h18M7 15h2",
		"M4 8 12 4l8 4v8l-8 4-8-4V8Zm8 4 8-4m-8 4-8-4m8 4v8",
		"M16 19v-1.5A3.5 3.5 0 0 0 12.5 14h-5A3.5 3.5 0 0 0 4 17.5V19M10 10.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM20 19v-1.5a3.5 3.5 0 0 0-2.6-3.4M16 4.6a3 3 0 0 1 0 5.8",
		"M12 3v18M16.5 7.2c-.8-1-2.2-1.7-4.5-1.7-2.5 0-4 1.2-4 3 0 4 9 1.8 9 6 0 1.9-1.6 3.3-4.5 3.3-2.2 0-3.8-.7-4.7-1.9",
	];

	const online = $derived(
		["thesys", "zen", "muse", "ember", "local"].filter((k) => laneStatus[k] === "up").length,
	);
	const ready = $derived(
		["thesys", "zen", "muse", "ember", "local"].filter(
			(k) => laneStatus[k] === "up" || laneStatus[k] === "configured",
		).length,
	);
</script>

<aside class="oui-sidebar hidden w-[17.5rem] shrink-0 flex-col gap-5 overflow-y-auto border-r border-white/5 p-4 lg:flex">
	<div class="flex items-center gap-2.5 px-1 pt-1">
		<div class="oui-brand-mark" aria-hidden="true">
			<svg viewBox="0 0 24 24" fill="none" class="h-4 w-4">
				<path d="M12 3.2 6.2 6.5v5.2c0 4 2.4 7.3 5.8 8.9 3.4-1.6 5.8-4.9 5.8-8.9V6.5L12 3.2Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
				<path d="M9.2 12.1 11.3 14l3.6-3.9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</div>
		<div class="text-[13px] font-semibold tracking-tight text-zinc-100">OpenUI Studio</div>
	</div>

	<button type="button" onclick={onNewChat} class="oui-new-btn">
		<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none">
			<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
		</svg>
		New dashboard
	</button>

	<div>
		<div class="oui-side-label">Start from a job</div>
		<div class="flex flex-col gap-1">
			{#each packs as pack, i}
				<button
					type="button"
					onclick={() => onStarter(pack.prompt)}
					class="oui-side-item group"
				>
					<span class="oui-side-icon">
						<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
							<path d={icons[i % icons.length]} stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</span>
					<span class="min-w-0">
						<span class="block truncate text-[12.5px] font-medium text-zinc-200">{pack.title}</span>
						<span class="block truncate text-[10.5px] text-zinc-500">{pack.blurb}</span>
					</span>
				</button>
			{/each}
		</div>
		<p class="mt-2 px-1 text-[10.5px] leading-relaxed text-zinc-500">
			Have your own numbers? Attach a CSV under the message box — the dashboard is built from
			your data only.
		</p>
	</div>

	{#if saved.length}
		<div>
			<div class="oui-side-label">Saved dashboards</div>
			<div class="flex flex-col gap-0.5">
				{#each saved as item}
					<div class="group flex items-center gap-1 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/[0.04]">
						<button type="button" onclick={() => onOpenSaved(item.id)} class="min-w-0 flex-1 cursor-pointer text-left">
							<div class="truncate text-[12px] text-zinc-300">{item.title}</div>
							<div class="text-[10px] text-zinc-600">
								{new Date(item.ts).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
							</div>
						</button>
						<button
							type="button"
							onclick={() => onDeleteSaved(item.id)}
							class="shrink-0 cursor-pointer rounded px-1 text-zinc-600 opacity-0 transition-opacity group-hover:opacity-100 hover:text-zinc-300"
							aria-label="Remove from list"
						>
							×
						</button>
					</div>
				{/each}
			</div>
		</div>
	{/if}

	<div class="mt-auto flex items-center gap-2 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5">
		<span class="relative flex h-2 w-2 shrink-0">
			<span class="absolute inline-flex h-full w-full rounded-full {ready > 0 ? 'bg-emerald-400' : 'bg-zinc-500'} opacity-40 blur-[2px]"></span>
			<span class="relative inline-flex h-2 w-2 rounded-full {ready > 0 ? 'bg-emerald-400' : 'bg-zinc-500'}"></span>
		</span>
		<div class="min-w-0 text-[10.5px] leading-tight">
			<div class="text-zinc-300">
				{online > 0 ? `${online} lane${online === 1 ? "" : "s"} live` : `${ready} lane${ready === 1 ? "" : "s"} ready`}
			</div>
			<div class="text-zinc-600">Hosted · OpenCode · Muse · local</div>
		</div>
	</div>
</aside>
