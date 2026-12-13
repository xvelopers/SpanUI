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
<style src="../styles/aspect-ratio.css"></style>
