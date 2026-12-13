<script setup lang="ts">
withDefaults(defineProps<{ variant?: "default" | "destructive" }>(), {
  variant: "default",
})
</script>
<template>
  <div role="alert" :data-variant="variant" class="ui-alert" data-slot="alert">
    <slot />
  </div>
</template>
<style src="../styles/alert.css"></style>
