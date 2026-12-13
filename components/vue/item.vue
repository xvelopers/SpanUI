<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: "default" | "outline" | "muted"
    size?: "default" | "sm" | "xs"
  }>(),
  { variant: "default", size: "default" },
)
</script>
<template>
  <div
    :data-variant="variant"
    :data-size="size"
    class="ui-item"
    data-slot="item"
  >
    <slot />
  </div>
</template>
<style src="../styles/item.css"></style>
