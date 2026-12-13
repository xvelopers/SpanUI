<script setup lang="ts">
import { ref, watchPostEffect } from "vue"
import { setup } from "../core/sidebar"

const props = withDefaults(
  defineProps<{ collapsible?: "icon" | "offcanvas" | "none" }>(),
  { collapsible: "icon" }
)
const root = ref<HTMLElement>()
watchPostEffect((cleanup) => {
  if (!root.value) return
  const disconnect = setup(root.value, props.collapsible)
  if (disconnect) cleanup(disconnect)
})
</script>
<template>
  <aside
    ref="root"
    class="ui-sidebar"
    :data-collapsible="props.collapsible"
    data-slot="sidebar"
  >
    <slot />
  </aside>
</template>
<style src="../styles/sidebar.css"></style>
