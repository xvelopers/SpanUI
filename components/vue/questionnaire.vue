<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue"
import { setup } from "../core/questionnaire"

const root = ref<HTMLFormElement>()
let disconnect: (() => void) | undefined
onMounted(() => (disconnect = setup(root.value!)))
onUnmounted(() => disconnect?.())
</script>
<template>
  <form ref="root" class="ui-questionnaire" data-slot="questionnaire">
    <slot />
  </form>
</template>
<style src="../styles/questionnaire.css"></style>
