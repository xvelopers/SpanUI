<script setup lang="ts">
withDefaults(defineProps<{ orientation?: "vertical" | "horizontal" }>(), {
  orientation: "vertical",
})
</script>
<template>
  <div
    role="radiogroup"
    :data-orientation="orientation"
    class="ui-radio-group"
    data-slot="radio-group"
  >
    <slot />
  </div>
</template>
<style src="../styles/radio-group.css"></style>
