<script setup lang="ts">
withDefaults(defineProps<{ ratio?: number }>(), { ratio: 1 })
</script>
<template>
  <div
    :style="{ aspectRatio: ratio }"
    :data-ratio="ratio"
    class="ui-aspect-ratio"
    data-slot="aspect-ratio"
  >
    <slot />
  </div>
</template>
<style>
.ui-aspect-ratio {
  position: relative;
  width: 100%;
  min-width: 0;
  overflow: hidden;
}
.ui-aspect-ratio > :is(img, video, iframe) {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  object-fit: cover;
}
</style>
