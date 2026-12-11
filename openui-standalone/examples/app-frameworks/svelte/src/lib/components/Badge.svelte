<script lang="ts">
  let { props }: { props: { text: string; color?: string; tone?: string; icon?: string } } = $props();
  const tones: Record<string, string> = {
    neutral: "bg-zinc-500/12 text-zinc-300 ring-zinc-500/25",
    success: "bg-emerald-500/12 text-emerald-300 ring-emerald-500/25",
    warning: "bg-amber-500/12 text-amber-300 ring-amber-500/25",
    danger: "bg-rose-500/12 text-rose-300 ring-rose-500/25",
    info: "bg-sky-500/12 text-sky-300 ring-sky-500/25",
    purple: "bg-violet-500/14 text-violet-300 ring-violet-500/25",
    pink: "bg-pink-500/12 text-pink-300 ring-pink-500/25",
  };
  const dots: Record<string, string> = {
    neutral: "bg-zinc-400",
    success: "bg-emerald-400",
    warning: "bg-amber-400",
    danger: "bg-rose-400",
    info: "bg-sky-400",
    purple: "bg-violet-400",
    pink: "bg-pink-400",
  };
  const key = $derived(props.color ?? props.tone ?? "neutral");
  const cls = $derived(tones[key] ?? tones.neutral);
  const dot = $derived(dots[key] ?? dots.neutral);
</script>

<span class="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset {cls}">
  <span class="h-1.5 w-1.5 rounded-full {dot}"></span>{props.text}
</span>
