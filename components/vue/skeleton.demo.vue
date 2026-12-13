<script setup lang="ts">
import Skeleton from "./skeleton.vue"
</script>
<template>
  <div
    style="
      display: flex;
      gap: 16px;
      align-items: center;
      width: min(100%, 314px);
    "
    aria-busy="true"
  >
    <Skeleton style="width: 48px; height: 48px; border-radius: 50%" />
    <div style="flex: 1; display: grid; gap: 8px">
      <Skeleton style="height: 16px" />
      <Skeleton style="height: 16px; width: 80%" />
    </div>
  </div>
</template>
