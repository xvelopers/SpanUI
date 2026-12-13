<script setup lang="ts">
import RangeCalendar from "./range-calendar.vue"
const now = new Date()
const month =
  now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0")
const dates = { start: month + "-11", end: month + "-18" }
</script>
<template>
  <div
    style="
      width: 100%;
      min-width: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
      gap: 12px;
      font-size: 14px;
      line-height: 20px;
    "
  >
    <RangeCalendar :model-value="dates" />
  </div>
</template>
