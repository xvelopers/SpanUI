<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue"
import { setup } from "../core/code-block"

const root = ref<HTMLElement>()
let disconnect: (() => void) | undefined
onMounted(() => (disconnect = setup(root.value!)))
onUnmounted(() => disconnect?.())
</script>
<template>
  <figure ref="root" class="ui-code-block" data-slot="code-block">
    <slot />
  </figure>
</template>
<style src="../styles/code-block.css"></style>
