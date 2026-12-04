<script lang="ts">
	interface Props {
		/** Shown once there is a conversation to clear. */
		onNewChat?: () => void;
		disabled?: boolean;
		model: string;
		onModelChange: (model: string) => void;
		onShare?: () => void;
		shareState?: "idle" | "saving" | "copied";
	}

	let { onNewChat, disabled = false, model, onModelChange, onShare, shareState = "idle" }: Props = $props();
</script>

<header
	class="shrink-0 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-6 py-4 flex items-center justify-between gap-4"
>
	<div>
		<h1 class="text-lg font-semibold text-zinc-900 dark:text-zinc-100">OpenUI Svelte Chat</h1>
		<p class="text-xs text-zinc-500 dark:text-zinc-400">
			Powered by @openuidev/svelte-lang & Vercel AI SDK
		</p>
	</div>
	<div class="flex items-center gap-2">
		<label class="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
			Model
			<select
				value={model}
				onchange={(e) => onModelChange((e.target as HTMLSelectElement).value)}
				{disabled}
				class="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2 py-1.5 text-sm text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:opacity-50 cursor-pointer"
			>
				<option value="flash">Gemini Flash (free)</option>
				<option value="flash-x2">Flash ×2 — best of 2, checker-judged</option>
				<option value="ember">Muse Ember</option>
				<option value="local">Local model (on this box, private)</option>
				<option value="muse-me">Cho-zen1 · Muse (live tunnel)</option>
				<option value="zen-pickle">Big Pickle (OpenCode free)</option>
				<option value="zen-deepseek">DeepSeek V4.1 Flash (OpenCode free)</option>
				<option value="zen-mimo">MiMo V2.6 Flash (OpenCode free)</option>
				<option value="zen-iceman">Iceman (OpenCode free)</option>
				<option value="zen-flint">Flint 40B (OpenCode free)</option>
				<option value="zen-nemotron-vl">Nemotron 3.5 Super VL (OpenCode free)</option>
				<option value="zen-nemotron">Nemotron 3.5 Lightning (OpenCode free)</option>
				<option value="zen-hy4">Hy4 Flash (OpenCode free)</option>
				<option value="zen-seaglass">Seaglass Alpha (OpenCode free)</option>
				<option value="zen-tidepool">Tidepool Alpha (OpenCode free)</option>
			</select>
		</label>
		{#if onShare}
			<button
				type="button"
				onclick={onShare}
				{disabled}
				class="rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
			>
				{shareState === "saving" ? "Saving..." : shareState === "copied" ? "Link copied!" : "Save & share"}
			</button>
		{/if}
		{#if onNewChat}
			<button
				type="button"
				onclick={onNewChat}
				{disabled}
				class="rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
			>
				New chat
			</button>
		{/if}
	</div>
</header>
