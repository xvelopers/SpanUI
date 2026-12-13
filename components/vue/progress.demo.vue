<script setup lang="ts">
import Progress from "./progress.vue"
import { ref, onMounted, onUnmounted } from "vue"
const progress = ref(13)
let timer: number
onMounted(() => {
  timer = window.setTimeout(() => (progress.value = 66), 500)
})
onUnmounted(() => window.clearTimeout(timer))
</script>
<template>
  <Progress aria-label="Upload" style="width: 60%" :value="progress" />
</template>
