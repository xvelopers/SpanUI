<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue"
import { setup } from "../core/calendar"

const root = ref<HTMLDivElement>()
let disconnect: (() => void) | undefined
onMounted(() => (disconnect = setup(root.value!)))
onUnmounted(() => disconnect?.())
</script>
<template>
  <div ref="root" class="ui-calendar" data-slot="calendar"><slot /></div>
</template>
<style src="../styles/calendar.css"></style>
<style src="../styles/select.css"></style>
