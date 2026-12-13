<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue"
import { setup } from "../core/toast"

const root = ref<HTMLDivElement>()
let disconnect: (() => void) | undefined
onMounted(() => (disconnect = setup(root.value!)))
onUnmounted(() => disconnect?.())
</script>
<template>
  <div ref="root" class="ui-toast" data-slot="toast"><slot /></div>
</template>
<style src="../styles/toast.css"></style>
