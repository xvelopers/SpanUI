<script setup lang="ts">
import { BookmarkIcon } from "./icons"
import { ref } from "vue"
import Toggle from "./toggle.vue"
const bookmarked = ref(false)
</script>
<template>
  <Toggle
    aria-label="Toggle bookmark"
    size="sm"
    variant="outline"
    v-model:pressed="bookmarked"
  >
    <BookmarkIcon :fill="bookmarked ? 'currentColor' : 'none'" />
    Bookmark
  </Toggle>
</template>
