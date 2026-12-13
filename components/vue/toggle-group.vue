<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue"
import { setup } from "../core/toggle-group"

const root = ref<HTMLDivElement>()
let disconnect: (() => void) | undefined
onMounted(() => (disconnect = setup(root.value!)))
onUnmounted(() => disconnect?.())
</script>
<template>
  <div ref="root" class="ui-toggle-group" data-slot="toggle-group" role="group">
    <slot />
  </div>
</template>
<style src="../styles/toggle-group.css"></style>
