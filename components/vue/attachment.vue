<script setup lang="ts">
withDefaults(
  defineProps<{
    orientation?: "vertical" | "horizontal"
    size?: "default" | "sm" | "xs"
    state?: "idle" | "uploading" | "processing" | "done" | "ready" | "error"
  }>(),
  { orientation: "horizontal", state: "done", size: "default" },
)
</script>
<template>
  <div
    :data-orientation="orientation"
    :data-state="state"
    :data-size="size"
    class="ui-attachment"
    data-slot="attachment"
  >
    <slot />
  </div>
</template>
<style src="../styles/attachment.css"></style>
