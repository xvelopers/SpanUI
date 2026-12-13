<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue"
import { setup } from "../core/menubar"

const root = ref<HTMLElement>()
let disconnect: (() => void) | undefined
onMounted(() => (disconnect = setup(root.value!)))
onUnmounted(() => disconnect?.())
</script>
<template>
  <nav ref="root" class="ui-menubar" data-slot="menubar"><slot /></nav>
</template>
<style src="../styles/menubar.css"></style>
