<script lang="ts">
  let { props }: { props: { text: string; color?: string; tone?: string; icon?: string } } = $props();
  const tones: Record<string, string> = {
    neutral: "bg-zinc-200 text-zinc-700 dark:bg-zinc-700/60 dark:text-zinc-200",
    success: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
    warning: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
    danger: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300",
    info: "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",
    purple: "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300",
    pink: "bg-pink-100 text-pink-800 dark:bg-pink-500/20 dark:text-pink-300",
  };
  const cls = $derived(tones[props.color ?? props.tone ?? "neutral"] ?? tones.neutral);
</script>

<span class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium {cls}">{props.text}</span>
