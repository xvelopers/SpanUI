<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue"
import { setup } from "../core/carousel"

const root = ref<HTMLDivElement>()
let disconnect: (() => void) | undefined
onMounted(() => (disconnect = setup(root.value!)))
onUnmounted(() => disconnect?.())
</script>
<template>
  <div
    ref="root"
    class="ui-carousel"
    data-slot="carousel"
    role="region"
    aria-roledescription="carousel"
  >
    <slot />
  </div>
</template>
<style src="../styles/carousel.css"></style>
