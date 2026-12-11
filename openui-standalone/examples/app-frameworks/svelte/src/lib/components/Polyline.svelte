<script lang="ts">
  let { props }: { props: { points: string; stroke?: string; strokeWidth?: number; opacity?: number } } = $props();
</script>

<polyline points={props.points} fill="none" stroke={props.stroke ?? "currentColor"} stroke-width={props.strokeWidth ?? 1} opacity={props.opacity} />
