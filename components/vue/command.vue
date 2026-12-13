<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue"
import { setupCommand } from "../core/command"

const root = ref<HTMLDivElement>()
let disconnect: (() => void) | undefined
onMounted(() => (disconnect = setupCommand(root.value!)))
onUnmounted(() => disconnect?.())
</script>
<template>
  <div ref="root" class="ui-command" data-slot="command"><slot /></div>
</template>
<style src="../styles/command.css"></style>
