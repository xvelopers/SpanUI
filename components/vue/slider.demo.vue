<script setup lang="ts">
import Slider from "./slider.vue"
import { ref } from "vue"
const volume = ref(75)
</script>
<template>
  <Slider
    aria-label="Volume"
    v-model="volume"
    style="width: min(100%, 20rem)"
  />
</template>
