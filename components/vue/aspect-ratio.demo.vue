<script setup lang="ts">
import AspectRatio from "./aspect-ratio.vue"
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
    <AspectRatio :ratio="16 / 9" style="max-width: 24rem; border-radius: 10px">
      <img src="./cover.png" alt="Soft gradient" style="filter: grayscale(1)" />
    </AspectRatio>
  </div>
</template>
