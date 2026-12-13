<script setup lang="ts">
withDefaults(defineProps<{ align?: "start" | "end" }>(), { align: "start" })
</script>
<template>
  <article :data-align="align" class="ui-message" data-slot="message">
    <slot />
  </article>
</template>
<style src="../styles/message.css"></style>
