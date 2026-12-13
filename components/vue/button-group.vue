<script setup lang="ts">
withDefaults(defineProps<{ orientation?: "horizontal" | "vertical" }>(), {
  orientation: "horizontal",
})
</script>
<template>
  <div
    role="group"
    :data-orientation="orientation"
    class="ui-button-group"
    data-slot="button-group"
  >
    <slot />
  </div>
</template>
<style src="../styles/button-group.css"></style>
