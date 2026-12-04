<script lang="ts">
	import { buildDataBlock, parseDataFile, type DataFile } from "$lib/datafile";

	interface Props {
		isLoading: boolean;
		onSubmit: (text: string, dataBlock?: string) => void;
		onStop: () => void;
	}

	let { isLoading, onSubmit, onStop }: Props = $props();
	let input = $state("");
	let attachment = $state<{ df: DataFile; block: string } | null>(null);
	let attachError = $state("");
	let fileInput = $state<HTMLInputElement>();

	async function handleFile(e: Event) {
		const file = (e.target as HTMLInputElement).files?.[0];
		(e.target as HTMLInputElement).value = "";
		if (!file) return;
		attachError = "";
		if (file.size > 2_000_000) {
			attachError = "That file is over 2 MB — trim it and try again.";
			return;
		}
		const text = await file.text();
		const df = parseDataFile(file.name, text);
		if (!df) {
			attachError = "Couldn't read that file — CSV, TSV or JSON with a header row works best.";
			return;
		}
		attachment = { df, block: buildDataBlock(df) };
	}

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		const text = input.trim();
		if ((!text && !attachment) || isLoading) return;
		input = "";
		const block = attachment?.block;
		attachment = null;
		onSubmit(text, block);
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSubmit(new SubmitEvent("submit"));
		}
	}
</script>

<div class="shrink-0 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
	<div class="max-w-3xl mx-auto">
		{#if attachment}
			<div
				class="mb-2 flex items-center gap-2 rounded-xl border border-violet-300 dark:border-violet-800 bg-violet-50 dark:bg-violet-950/40 px-3 py-2 text-sm text-violet-900 dark:text-violet-200"
			>
				<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M9 12h6m-6 4h6M9 8h1m4-5H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z"
					/>
				</svg>
				<span class="font-medium truncate">{attachment.df.name}</span>
				<span class="text-xs opacity-75 shrink-0">
					{attachment.df.totalRows} rows × {attachment.df.columns.length} columns — the reply will use only this data
				</span>
				<button
					type="button"
					onclick={() => (attachment = null)}
					class="ml-auto shrink-0 rounded-md px-1.5 text-base leading-none hover:bg-violet-100 dark:hover:bg-violet-900 cursor-pointer"
					aria-label="Remove attachment"
				>
					×
				</button>
			</div>
		{/if}
		{#if attachError}
			<div class="mb-2 text-xs text-red-600 dark:text-red-400">{attachError}</div>
		{/if}
		<form class="flex gap-2" onsubmit={handleSubmit}>
			<input
				bind:this={fileInput}
				type="file"
				accept=".csv,.tsv,.json,.txt,text/csv,application/json"
				class="hidden"
				onchange={handleFile}
			/>
			<button
				type="button"
				onclick={() => fileInput?.click()}
				disabled={isLoading}
				title="Attach a data file (CSV, TSV or JSON) — the dashboard is built from your real numbers"
				class="shrink-0 rounded-xl border border-zinc-300 dark:border-zinc-700 px-3 py-2.5 text-sm text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50 cursor-pointer"
			>
				<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="1.8"
						d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32a1.5 1.5 0 01-2.122-2.122L16.97 5.657"
					/>
				</svg>
			</button>
			<input
				type="text"
				placeholder={attachment ? "Ask about your data..." : "Type a message..."}
				bind:value={input}
				onkeydown={handleKeydown}
				disabled={isLoading}
				class="flex-1 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent disabled:opacity-50"
			/>
			{#if isLoading}
				<button
					type="button"
					onclick={onStop}
					class="rounded-xl bg-zinc-200 dark:bg-zinc-700 px-5 py-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors cursor-pointer"
				>
					Stop
				</button>
			{:else}
				<button
					type="submit"
					disabled={!input.trim() && !attachment}
					class="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
				>
					Send
				</button>
			{/if}
		</form>
	</div>
</div>
