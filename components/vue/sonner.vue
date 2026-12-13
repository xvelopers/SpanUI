<script lang="ts">
import {
  CircleCheckIcon,
  CircleXIcon,
  InfoIcon,
  LoaderCircleIcon,
  TriangleAlertIcon,
  XIcon,
} from "./icons"
import { type Position, mount, toast } from "../core/sonner"
export { toast }

const noticeIcons = {
  success: CircleCheckIcon,
  info: InfoIcon,
  warning: TriangleAlertIcon,
  error: CircleXIcon,
  loading: LoaderCircleIcon,
  dismiss: XIcon,
}
function icon(name: keyof typeof noticeIcons) {
  const ns = "http://www.w3.org/2000/svg"
  const svg = document.createElementNS(ns, "svg")
  svg.setAttribute("viewBox", "0 0 24 24")
  svg.setAttribute("aria-hidden", "true")
  for (const [tag, attrs] of noticeIcons[name].nodes) {
    const node = document.createElementNS(ns, tag)
    for (const [key, value] of Object.entries(attrs))
      node.setAttribute(key, value)
    svg.append(node)
  }
  return svg
}
</script>
<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from "vue"
const props = withDefaults(
  defineProps<{ position?: Position; limit?: number }>(),
  { position: "top-center", limit: 3 }
)
const host = ref<HTMLDivElement>()
let dispose: (() => void) | undefined
function connect() {
  dispose?.()
  dispose = mount(host.value!, props.limit, icon)
}
onMounted(connect)
watch(() => props.limit, connect)
onUnmounted(() => dispose?.())
</script>
<template>
  <div class="ui-sonner" data-slot="sonner">
    <slot />
    <div ref="host" :data-default-position="position" />
  </div>
</template>
<style src="../styles/sonner.css"></style>
