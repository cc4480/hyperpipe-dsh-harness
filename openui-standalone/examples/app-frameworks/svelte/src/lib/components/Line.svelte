<script lang="ts">
  let { props }: { props: { x1: number; y1: number; x2: number; y2: number; stroke?: string; strokeWidth?: number; opacity?: number } } = $props();
</script>

<line x1={props.x1} y1={props.y1} x2={props.x2} y2={props.y2} stroke={props.stroke ?? "currentColor"} stroke-width={props.strokeWidth ?? 1} opacity={props.opacity} />
