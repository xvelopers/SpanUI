<script setup lang="ts">
import { computed, ref } from "vue"
import { type Props, layout } from "../core/chart"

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
<style src="../styles/chart.css"></style>
