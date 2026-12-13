<script setup lang="ts">
withDefaults(
  defineProps<{
    align?: "start" | "end"
    variant?: "default" | "muted" | "outline" | "ghost"
  }>(),
  { align: "start", variant: "default" },
)
</script>
<template>
  <div
    :data-align="align"
    :data-variant="variant"
    class="ui-bubble"
    data-slot="bubble"
  >
    <slot />
  </div>
</template>
<style src="../styles/bubble.css"></style>
