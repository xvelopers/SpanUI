<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue"
import { setup } from "../core/message-scroller"

const root = ref<HTMLDivElement>()
let disconnect: (() => void) | undefined
onMounted(() => (disconnect = setup(root.value!)))
onUnmounted(() => disconnect?.())
</script>
<template>
  <div
    ref="root"
    class="ui-message-scroller"
    data-slot="message-scroller"
    role="log"
    tabindex="0"
  >
    <slot />
  </div>
</template>
<style src="../styles/message-scroller.css"></style>
