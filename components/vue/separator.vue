<script setup lang="ts">
withDefaults(defineProps<{ orientation?: "horizontal" | "vertical" }>(), {
  orientation: "horizontal",
})
</script>

<template>
  <div
    class="ui-separator"
    data-slot="separator"
    role="separator"
    :aria-orientation="orientation"
  >
    <slot />
  </div>
</template>

<style src="../styles/separator.css"></style>
