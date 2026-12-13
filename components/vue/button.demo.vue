<script setup lang="ts">
import { ArrowUpIcon } from "./icons"
import Button from "./button.vue"
</script>
<template>
  <div style="display: flex; gap: 8px">
    <Button variant="outline">Button</Button>
    <Button variant="outline" size="icon" aria-label="Submit">
      <ArrowUpIcon size="2" />
    </Button>
  </div>
</template>
