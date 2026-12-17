<script setup lang="ts">
import SegmentedControl from "./spanui/components/segmented-control.vue"
defineProps<{ name: string; items: string[] }>()
const value = defineModel<string>({ required: true })
</script>
<template>
  <SegmentedControl size="sm" :aria-label="name" class="choices">
    <label v-for="item in items" :key="item"
      ><input type="radio" :name="name" :value="item" v-model="value" />{{
        item
      }}</label
    >
  </SegmentedControl>
</template>
<style scoped>
.choices.ui-segmented-control {
  font-size: 12px;
  --segment-padding: 10px;
  flex: none;
}
</style>
