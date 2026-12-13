<script setup lang="ts">
import { ref } from "vue"
defineProps<{
  src?: string
  alt: string
  fallback?: string
  size?: "default" | "sm" | "lg"
  badge?: boolean
}>()
const failed = ref<string>()
</script>
<template>
  <span class="ui-avatar" role="img" :aria-label="alt" :data-size="size">
    {{ fallback ?? alt.slice(0, 2) }}
    <img v-if="src && failed !== src" :src="src" alt="" @error="failed = src" />
    <span v-if="badge" data-badge="" />
  </span>
</template>
<style src="../styles/avatar.css"></style>
