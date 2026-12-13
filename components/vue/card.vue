<script setup lang="ts">
withDefaults(defineProps<{ size?: "default" | "sm" | "lg" }>(), {
  size: "default",
})
</script>
<template>
  <article :data-size="size" class="ui-card" data-slot="card"><slot /></article>
</template>
<style src="../styles/card.css"></style>
