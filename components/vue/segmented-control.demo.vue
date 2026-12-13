<script setup lang="ts">
import SegmentedControl from "./segmented-control.vue"
</script>
<template>
  <SegmentedControl aria-label="Time range">
    <label>
      <input type="radio" name="range" value="day" />
      Day
    </label>
    <label>
      <input type="radio" name="range" value="week" checked />
      Week
    </label>
    <label>
      <input type="radio" name="range" value="month" />
      Month
    </label>
  </SegmentedControl>
</template>
