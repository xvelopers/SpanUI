<script setup lang="ts">
import ScrollArea from "./scroll-area.vue"

import { ref, onMounted, onUnmounted } from "vue"
function mount(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  const tags = root.querySelector("[data-tags]")!
  for (let i = 50; i > 0; i--) {
    const tag = document.createElement("div")
    tag.textContent = "v1.2.0-beta." + i
    tags.append(tag)
  }
  return () => controller.abort()
}
const host = ref<HTMLDivElement>()
let dispose: (() => void) | undefined
onMounted(() => {
  dispose = mount(host.value!)
})
onUnmounted(() => dispose?.())
</script>
<template>
  <div
    style="
      width: 100%;
      min-width: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
      gap: 12px;
      font-size: 14px;
      line-height: 20px;
    "
    ref="host"
  >
    <ScrollArea
      aria-label="Tags"
      style="
        width: 12rem;
        height: 18rem;
        border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
        padding: 16px;
        line-height: 20px;
      "
    >
      <strong style="font-weight: 500; display: block; margin-bottom: 4px">
        Tags
      </strong>
      <div data-tags=""></div>
    </ScrollArea>
  </div>
</template>

<style>
[data-tags] > div {
  padding-block: 8px;
  border-bottom: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
}
</style>
