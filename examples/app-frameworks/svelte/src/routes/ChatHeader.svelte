<script lang="ts">
	import {
		groupModels,
		laneForModel,
		modelInfo,
		type ModelInfo,
		type ModelGroup,
	} from "$lib/models";

	export type LaneStatusMap = Record<string, "up" | "configured" | "down" | "unconfigured">;

	interface Props {
		/** Shown once there is a conversation to clear. */
		onNewChat?: () => void;
		disabled?: boolean;
		model: string;
		onModelChange: (model: string) => void;
		onShare?: () => void;
		shareState?: "idle" | "saving" | "copied";
		models?: ModelInfo[];
		laneStatus?: LaneStatusMap;
		messageCount?: number;
	}

	let {
		onNewChat,
		disabled = false,
		model,
		onModelChange,
		onShare,
		shareState = "idle",
		models = [],
		laneStatus = {},
		messageCount = 0,
	}: Props = $props();

	const groups = $derived(groupModels(models.length ? models : undefined));
	const selected = $derived(modelInfo(model));
	const lane = $derived(laneForModel(model));
	const status = $derived(laneStatus[lane] ?? "configured");

	const statusStyle: Record<string, { dot: string; text: string; label: string }> = {
		up: { dot: "bg-emerald-400", text: "text-emerald-300/80", label: "live" },
		configured: { dot: "bg-sky-400", text: "text-sky-300/80", label: "ready" },
		down: { dot: "bg-rose-400", text: "text-rose-300/80", label: "offline" },
		unconfigured: { dot: "bg-zinc-500", text: "text-zinc-400", label: "no key" },
	};
	const st = $derived(statusStyle[status] ?? statusStyle.configured);

	function groupLabel(group: ModelGroup): string {
		if (group === "OpenCode free") return "OpenCode · free";
		return group;
	}
</script>

<header
	class="oui-header shrink-0 border-b border-white/5 px-4 py-3 sm:px-6"
>
	<div class="mx-auto flex max-w-[1500px] items-center justify-between gap-4">
		<div class="flex min-w-0 items-center gap-3">
			<div class="oui-brand-mark" aria-hidden="true">
				<svg viewBox="0 0 24 24" fill="none" class="h-4 w-4">
					<path
						d="M12 3.2 6.2 6.5v5.2c0 4 2.4 7.3 5.8 8.9 3.4-1.6 5.8-4.9 5.8-8.9V6.5L12 3.2Z"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linejoin="round"
					/>
					<path d="M9.2 12.1 11.3 14l3.6-3.9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
			</div>
			<div class="min-w-0">
				<div class="flex items-center gap-2">
					<h1 class="truncate text-[15px] font-semibold tracking-tight text-zinc-50">
						OpenUI <span class="font-normal text-zinc-400">Studio</span>
					</h1>
					<span class="oui-live-pill hidden sm:inline-flex" class:oui-live-pill-down={st.label === "offline" || st.label === "no key"}>
						<span class="oui-live-dot" class:oui-live-dot-down={st.label === "offline" || st.label === "no key"}></span>
						{st.label === "offline" ? "offline" : st.label === "no key" ? "no key" : "live"}
					</span>
				</div>
				<p class="truncate text-[11px] text-zinc-500">
					Streaming interfaces · {messageCount === 0 ? "start a dashboard" : `${messageCount} message${messageCount === 1 ? "" : "s"}`}
				</p>
			</div>
		</div>

		<div class="flex items-center gap-2">
			<div class="oui-model-picker hidden items-center gap-2.5 rounded-xl border border-white/8 bg-white/[0.03] px-2.5 py-1.5 md:flex">
				<span class="relative flex h-2 w-2 shrink-0" title="Lane status: {st.label}">
					<span class="absolute inline-flex h-full w-full rounded-full {st.dot} opacity-40 blur-[2px]"></span>
					<span class="relative inline-flex h-2 w-2 rounded-full {st.dot}"></span>
				</span>
				<div class="min-w-0">
					<div class="flex items-center gap-1.5">
						<label for="oui-model" class="text-[10px] font-medium tracking-[0.14em] text-zinc-500 uppercase">Model</label>
						<span class="text-[10px] {st.text}">{st.label}</span>
					</div>
					<div class="flex items-center gap-2">
						<select
							id="oui-model"
							value={model}
							onchange={(e) => onModelChange((e.target as HTMLSelectElement).value)}
							{disabled}
							class="max-w-[15rem] cursor-pointer appearance-none bg-transparent pr-4 text-[13px] font-medium text-zinc-100 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
						>
							{#each groups as g}
								<optgroup label={groupLabel(g.group)}>
									{#each g.items as m}
										<option value={m.id}>{m.label}</option>
									{/each}
								</optgroup>
							{/each}
						</select>
						<svg class="pointer-events-none -ml-4 h-3 w-3 text-zinc-500" viewBox="0 0 24 24" fill="none">
							<path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</div>
				</div>
			</div>

			<!-- Compact picker on small screens -->
			<label class="oui-model-picker flex items-center gap-2 rounded-xl border border-white/8 bg-white/[0.03] px-2.5 py-1.5 md:hidden">
				<span class="h-2 w-2 rounded-full {st.dot}"></span>
				<select
					value={model}
					onchange={(e) => onModelChange((e.target as HTMLSelectElement).value)}
					{disabled}
					aria-label="Model"
					class="max-w-[9rem] cursor-pointer bg-transparent text-[13px] font-medium text-zinc-100 focus:outline-none"
				>
					{#each groups as g}
						<optgroup label={groupLabel(g.group)}>
							{#each g.items as m}
								<option value={m.id}>{m.short}</option>
							{/each}
						</optgroup>
					{/each}
				</select>
			</label>

			{#if onShare}
				<button
					type="button"
					onclick={onShare}
					{disabled}
					class="oui-icon-btn"
					title="Save a shareable link to this conversation"
				>
					<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none">
						<path d="M12 3v11m0 0 4-4m-4 4-4-4M5 16v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
					</svg>
					<span class="hidden sm:inline">
						{shareState === "saving" ? "Saving…" : shareState === "copied" ? "Copied" : "Share"}
					</span>
				</button>
			{/if}

			{#if onNewChat}
				<button
					type="button"
					onclick={onNewChat}
					{disabled}
					class="oui-icon-btn oui-icon-btn-primary"
					title="Start a new conversation"
				>
					<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none">
						<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
					</svg>
					<span class="hidden sm:inline">New</span>
				</button>
			{/if}
		</div>
	</div>

	<div class="mx-auto mt-2 flex max-w-[1500px] items-center gap-2 pl-11">
		<p class="truncate text-[11px] text-zinc-500">
			<span class="text-zinc-400">{selected.label}</span>
			<span class="mx-1.5 text-zinc-600">·</span>
			{selected.strength}
		</p>
		<span class="hidden items-center gap-3 text-[10px] text-zinc-500 sm:flex">
			<span class="inline-flex items-center gap-1" title="Output quality">
				quality
				<span class="inline-flex gap-0.5">
					{#each [1, 2, 3] as n}
						<span class="h-1 w-1 rounded-full {n <= selected.quality ? 'bg-violet-400' : 'bg-white/12'}"></span>
					{/each}
				</span>
			</span>
			<span class="inline-flex items-center gap-1" title="Response speed">
				speed
				<span class="inline-flex gap-0.5">
					{#each [1, 2, 3] as n}
						<span class="h-1 w-1 rounded-full {n <= selected.speed ? 'bg-cyan-400' : 'bg-white/12'}"></span>
					{/each}
				</span>
			</span>
			<span class="text-zinc-600">{selected.profile} tier</span>
		</span>
	</div>
</header>
