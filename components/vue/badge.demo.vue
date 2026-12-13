<script setup lang="ts">
import Badge from "./badge.vue"
</script>
<template>
  <div
    style="display: flex; gap: 8px; flex-wrap: wrap; justify-content: center"
  >
    <Badge>Badge</Badge>
    <Badge variant="secondary">Secondary</Badge>
    <Badge variant="destructive">Destructive</Badge>
    <Badge variant="outline">Outline</Badge>
  </div>
</template>
