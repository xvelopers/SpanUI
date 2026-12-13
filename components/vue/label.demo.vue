<script setup lang="ts">
import Label from "./label.vue"
import Checkbox from "./checkbox.vue"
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
    <Label>
      <Checkbox />
      Accept terms and conditions
    </Label>
  </div>
</template>
