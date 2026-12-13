<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue"
function setup(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  let follow = root.dataset.start !== "top"
  let first = root.firstElementChild
  let height = root.scrollHeight
  if (follow) root.scrollTop = height
  root.addEventListener(
    "scroll",
    () => {
      follow = root.scrollHeight - root.clientHeight - root.scrollTop < 3
    },
    { signal },
  )
  const observer = new MutationObserver(() => {
    const prepended =
      first && root.firstElementChild !== first && root.contains(first)
    if (prepended) root.scrollTop += root.scrollHeight - height
    else if (follow) root.scrollTop = root.scrollHeight
    height = root.scrollHeight
    first = root.firstElementChild
  })
  observer.observe(root, {
    childList: true,
    subtree: true,
    characterData: true,
  })
  signal.addEventListener("abort", () => observer.disconnect())
  return () => controller.abort()
}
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
<style>
.ui-message-scroller {
  width: 100%;
  height: 20rem;
  box-sizing: border-box;
  overflow-y: auto;
  overscroll-behavior: contain;
  overflow-anchor: none;
  scrollbar-width: thin;
  scrollbar-color: var(--border, light-dark(#e5e5e5, #ffffff1a)) transparent;
  font-size: 0.875rem;
  line-height: 1.5;
  padding: 0.75rem;
}
.ui-message-scroller p {
  margin: 0 0 0.75rem;
}
.ui-message-scroller p:last-child {
  margin: 0;
}
</style>
