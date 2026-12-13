<script setup lang="ts">
import { ref } from "vue"
import MultiSelect from "./multi-select.vue"

const items = ["React", "Vue", "Angular", "Svelte", "Solid", "Preact"].map(
  (label) => ({
    label,
    value: label.toLowerCase(),
  })
)
const selected = ref(["react", "vue"])
</script>
<template>
  <MultiSelect
    label="Frameworks"
    name="frameworks"
    :items="items"
    v-model="selected"
  />
</template>
