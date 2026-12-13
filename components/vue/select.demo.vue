<script setup lang="ts">
import Select from "./select.vue"
const items = [
  { label: "Select a fruit", value: "" },
  ...["Apple", "Banana", "Blueberry", "Grapes", "Pineapple"].map((label) => ({
    label,
    value: label.toLowerCase(),
  })),
]
</script>
<template>
  <Select :items="items" label="Fruits" aria-label="Fruit" name="fruit" />
</template>
