<script setup lang="ts">
import DatePicker from "./date-picker.vue"
import Button from "./button.vue"
</script>
<template>
  <DatePicker style="max-width: 100%">
    <Button
      variant="outline"
      type="button"
      data-trigger=""
      aria-haspopup="dialog"
    >
      Pick a date
    </Button>
    <input type="hidden" name="date" />
    <div
      data-calendar=""
      popover="auto"
      role="dialog"
      aria-label="Choose date"
    />
  </DatePicker>
</template>
