<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?:
      | "default"
      | "secondary"
      | "success"
      | "warning"
      | "info"
      | "pending"
      | "destructive"
      | "outline"
      | "ghost"
      | "link"
  }>(),
  { variant: "default" }
)
</script>

<template>
  <span class="ui-badge" data-slot="badge" :data-variant="variant">
    <slot />
  </span>
</template>

<style src="../styles/badge.css"></style>
