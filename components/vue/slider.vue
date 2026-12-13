<script setup lang="ts">
import { sliderFill } from "../core/slider"

withDefaults(defineProps<{ min?: number; max?: number }>(), {
  min: 0,
  max: 100,
})
const value = defineModel<number>()
</script>
<template>
  <input
    type="range"
    class="ui-slider"
    :min="min"
    :max="max"
    :value="value ?? (min + max) / 2"
    @input="value = ($event.target as HTMLInputElement).valueAsNumber"
    :style="{
      '--fill': sliderFill(value ?? (min + max) / 2, min, max),
    }"
  />
</template>
<style src="../styles/slider.css"></style>
