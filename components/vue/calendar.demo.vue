<script setup lang="ts">
import Calendar from "./calendar.vue"
const today = new Date()
const selected = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  "07",
].join("-")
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
    <Calendar data-dropdown="">
      <input type="hidden" name="date" :value="selected" />
      <div data-calendar="" role="group" aria-label="Choose date" />
    </Calendar>
  </div>
</template>
