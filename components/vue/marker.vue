<script setup lang="ts">
withDefaults(
  defineProps<{ variant?: "default" | "separator" | "bordered" }>(),
  { variant: "default" },
)
</script>
<template>
  <div :data-variant="variant" class="ui-marker" data-slot="marker">
    <slot />
  </div>
</template>
<style src="../styles/marker.css"></style>
