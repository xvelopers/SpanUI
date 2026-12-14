<script setup lang="ts">
import Card from "./ui/card.vue"
</script>

<template>
  <Card class="studio-card"><slot /></Card>
</template>

<style scoped>
#app .studio-card {
  --space: 0px;
  box-shadow: none;
  border: var(--studio-divider);
  border-radius: 14px;
}
</style>
