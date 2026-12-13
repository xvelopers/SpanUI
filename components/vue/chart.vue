<script setup lang="ts">
import { computed, ref } from "vue"
type Props = {
  data: { label: string; value: number }[]
  label: string
  type?: "bar" | "line" | "area"
  color?: string
  domainMax?: number
}
function layout(data: Props["data"], domainMax = 0) {
  const max = Math.max(1, domainMax, ...data.map((d) => d.value))
  const min = Math.min(0, ...data.map((d) => d.value))
  const y = (n: number) => 144 - ((n - min) / (max - min)) * 120
  const step = 320 / Math.max(data.length, 1)
  const points = data.map((d, i) => ({
    ...d,
    x: (i + 0.5) * step,
    y: y(d.value),
  }))
  const line = points.map((d) => d.x + "," + d.y).join(" ")
  return {
    points,
    line,
    width: step * (data.length > 15 ? 0.8 : 0.68),
    zero: y(0),
    area: points.length
      ? points[0].x +
        "," +
        y(0) +
        " " +
        line +
        " " +
        points[points.length - 1].x +
        "," +
        y(0)
      : "",
  }
}
const props = withDefaults(defineProps<Props>(), {
  type: "bar",
  color: "var(--chart-1,#2563eb)",
})
const plot = computed(() => layout(props.data, props.domainMax))
const hint = ref("")
</script>
<template>
  <figure class="ui-chart">
    <figcaption>
      {{ label }}
      <output>{{ hint }}</output>
    </figcaption>
    <svg viewBox="0 0 320 170" role="group" :aria-label="label">
      <line
        v-for="y in [24, 54, 84, 114, 144]"
        :key="y"
        x1="0"
        x2="320"
        :y1="y"
        :y2="y"
      />
      <polygon
        v-if="type === 'area'"
        :points="plot.area"
        :fill="color"
        opacity=".15"
      />
      <polyline
        v-if="type !== 'bar'"
        :points="plot.line"
        :stroke="color"
        fill="none"
        stroke-width="2"
      />
      <g
        v-for="(d, i) in plot.points"
        :key="i"
        tabindex="0"
        role="img"
        :aria-label="d.label + ' ' + d.value"
        :fill="color"
        @pointerenter="hint = d.label + ' · ' + d.value"
        @pointerleave="hint = ''"
        @focus="hint = d.label + ' · ' + d.value"
        @blur="hint = ''"
      >
        <rect
          v-if="type === 'bar'"
          :x="d.x - plot.width / 2"
          :y="Math.min(d.y, plot.zero)"
          rx="4"
          :width="plot.width"
          :height="Math.abs(plot.zero - d.y)"
        />
        <circle v-else :cx="d.x" :cy="d.y" r="4" />
        <text :x="d.x" y="164" text-anchor="middle">{{ d.label }}</text>
      </g>
    </svg>
  </figure>
</template>
<style>
.ui-chart {
  width: 100%;
  margin: 0;
  max-width: 32rem;
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.ui-chart figcaption {
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.ui-chart output {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  font-weight: 400;
  font-variant-numeric: tabular-nums;
}
.ui-chart svg {
  display: block;
  width: 100%;
  overflow: visible;
}
.ui-chart text {
  font: 12px system-ui;
  fill: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-chart line {
  stroke: var(--border, light-dark(#e5e5e5, #ffffff1a));
}
.ui-chart g:is(:focus, :hover) {
  opacity: 0.7;
}
.ui-chart g:focus-visible {
  outline: 2px solid var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
</style>
