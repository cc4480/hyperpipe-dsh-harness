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
	let textarea = $state<HTMLTextAreaElement>();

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

	function submit() {
		const text = input.trim();
		if ((!text && !attachment) || isLoading) return;
		input = "";
		const block = attachment?.block;
		attachment = null;
		if (textarea) textarea.style.height = "auto";
		onSubmit(text, block);
	}

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		submit();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			submit();
		}
	}

	// Grow with the content, up to six lines, then scroll.
	function resize() {
		if (!textarea) return;
		textarea.style.height = "auto";
		textarea.style.height = Math.min(textarea.scrollHeight, 168) + "px";
	}
</script>

<div class="oui-composer shrink-0 px-4 pb-4 pt-2">
	<div class="mx-auto max-w-4xl">
		{#if attachment}
			<div class="oui-attachment mb-2">
				<span class="oui-attachment-icon">
					<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
						<path d="M9 12h6m-6 4h6M9 8h1m4-5H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
					</svg>
				</span>
				<span class="min-w-0">
					<span class="block truncate text-[12.5px] font-medium text-violet-100">{attachment.df.name}</span>
					<span class="block text-[10.5px] text-violet-300/70">
						{attachment.df.totalRows.toLocaleString()} rows × {attachment.df.columns.length} columns · reply uses only this data
					</span>
				</span>
				<button
					type="button"
					onclick={() => (attachment = null)}
					class="ml-auto shrink-0 cursor-pointer rounded-md px-1.5 text-base leading-none text-violet-300/70 hover:bg-white/10 hover:text-violet-100"
					aria-label="Remove attachment"
				>
					×
				</button>
			</div>
		{/if}
		{#if attachError}
			<div class="mb-2 text-[11px] text-rose-400">{attachError}</div>
		{/if}

		<form class="oui-composer-box" onsubmit={handleSubmit}>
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
				class="oui-attach-btn"
				aria-label="Attach a data file"
			>
				<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="1.7"
						d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32a1.5 1.5 0 01-2.122-2.122L16.97 5.657"
						stroke="currentColor"
					/>
				</svg>
			</button>

			<textarea
				bind:this={textarea}
				rows="1"
				placeholder={attachment ? "Ask about your data…" : "Describe a dashboard…"}
				bind:value={input}
				onkeydown={handleKeydown}
				oninput={resize}
				disabled={isLoading}
				class="oui-textarea"
			></textarea>

			{#if isLoading}
				<button type="button" onclick={onStop} class="oui-stop-btn" title="Stop generating">
					<span class="h-2.5 w-2.5 rounded-[2px] bg-current"></span>
					<span class="hidden sm:inline">Stop</span>
				</button>
			{:else}
				<button
					type="submit"
					disabled={!input.trim() && !attachment}
					class="oui-send-btn"
					title="Send (Enter)"
					aria-label="Send message"
				>
					<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none">
						<path d="M4.5 12h15m0 0-6-6m6 6-6 6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
					</svg>
				</button>
			{/if}
		</form>

		<div class="mt-2 flex items-center justify-between gap-3 px-1 text-[10.5px] text-zinc-600">
			<span class="inline-flex items-center gap-1.5">
				<svg class="h-3 w-3" viewBox="0 0 24 24" fill="none">
					<path d="M12 3.2 6.2 6.5v5.2c0 4 2.4 7.3 5.8 8.9 3.4-1.6 5.8-4.9 5.8-8.9V6.5L12 3.2Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
				</svg>
				Figures are traced back to your data
			</span>
			<span class="hidden items-center gap-1 sm:inline-flex">
				<kbd class="oui-kbd">↵</kbd> send
				<span class="text-zinc-700">·</span>
				<kbd class="oui-kbd">⇧ ↵</kbd> newline
			</span>
		</div>
	</div>
</div>
