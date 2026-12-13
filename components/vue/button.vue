<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?:
      | "default"
      | "outline"
      | "secondary"
      | "ghost"
      | "destructive"
      | "link"
    size?:
      | "default"
      | "xs"
      | "sm"
      | "lg"
      | "icon"
      | "icon-xs"
      | "icon-sm"
      | "icon-lg"
  }>(),
  { variant: "default", size: "default" }
)
</script>
<template>
  <button
    type="button"
    class="ui-button"
    data-slot="button"
    :data-variant="variant"
    :data-size="size"
  >
    <slot />
  </button>
</template>

<style src="../styles/button.css"></style>
