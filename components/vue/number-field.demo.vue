<script setup lang="ts">
import NumberField from "./number-field.vue"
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
    <NumberField label="Age" :min="0" :model-value="18" />
  </div>
</template>
