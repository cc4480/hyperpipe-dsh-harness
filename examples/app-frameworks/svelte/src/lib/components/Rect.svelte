<script lang="ts">
  let { props }: { props: { x: number; y: number; width: number; height: number; rx?: number; fill?: string; stroke?: string; strokeWidth?: number; opacity?: number } } = $props();
</script>

<rect x={props.x} y={props.y} width={props.width} height={props.height} rx={props.rx} fill={props.fill ?? (props.stroke ? "none" : "currentColor")} stroke={props.stroke} stroke-width={props.strokeWidth} opacity={props.opacity} />
