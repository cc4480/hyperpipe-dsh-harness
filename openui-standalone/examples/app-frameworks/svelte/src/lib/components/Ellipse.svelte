<script lang="ts">
  let { props }: { props: { cx: number; cy: number; rx: number; ry: number; fill?: string; stroke?: string; strokeWidth?: number; opacity?: number } } = $props();
</script>

<ellipse cx={props.cx} cy={props.cy} rx={props.rx} ry={props.ry} fill={props.fill ?? (props.stroke ? "none" : "currentColor")} stroke={props.stroke} stroke-width={props.strokeWidth} opacity={props.opacity} />
