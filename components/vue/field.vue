<script setup lang="ts">
withDefaults(
  defineProps<{ orientation?: "vertical" | "horizontal" | "responsive" }>(),
  { orientation: "vertical" }
)
</script>
<template>
  <div
    role="group"
    :data-orientation="orientation"
    class="ui-field"
    data-slot="field"
  >
    <slot />
  </div>
</template>
<style src="../styles/field.css"></style>
