<script setup lang="ts">
import TagsInput from "./tags-input.vue"
const fruits = ["Apple", "Banana"]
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
    <TagsInput :model-value="fruits" placeholder="Fruits..." />
  </div>
</template>
