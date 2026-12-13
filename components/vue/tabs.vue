<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue"
import { setupTabs } from "../core/tabs"

const root = ref<HTMLDivElement>()
let disconnect: (() => void) | undefined
onMounted(() => (disconnect = setupTabs(root.value!)))
onUnmounted(() => disconnect?.())
</script>
<template>
  <div ref="root" class="ui-tabs" data-slot="tabs"><slot /></div>
</template>
<style src="../styles/tabs.css"></style>
