<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue"
function setup(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  const buttons = () =>
    Array.from(
      root.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")
    )
  buttons().forEach((button) => {
    if (!button.hasAttribute("aria-pressed"))
      button.setAttribute("aria-pressed", "false")
  })
  root.addEventListener(
    "click",
    (event) => {
      const target = (event.target as Element).closest("button")
      if (!target || target.disabled || event.defaultPrevented) return
      const pressed = target.getAttribute("aria-pressed") === "true"
      if (root.dataset.multiple !== "true")
        buttons().forEach((button) =>
          button.setAttribute("aria-pressed", "false")
        )
      target.setAttribute("aria-pressed", String(!pressed))
      root.dispatchEvent(new Event("change", { bubbles: true }))
    },
    { signal }
  )
  root.addEventListener(
    "keydown",
    (event) => {
      const list = buttons()
      const i = list.indexOf(event.target as HTMLButtonElement)
      if (i < 0 || !event.key.startsWith("Arrow")) return
      event.preventDefault()
      list[
        (i + list.length + (/Right|Down/.test(event.key) ? 1 : -1)) %
          list.length
      ]?.focus()
    },
    { signal }
  )
  return () => controller.abort()
}
const root = ref<HTMLDivElement>()
let disconnect: (() => void) | undefined
onMounted(() => (disconnect = setup(root.value!)))
onUnmounted(() => disconnect?.())
</script>
<template>
  <div ref="root" class="ui-toggle-group" data-slot="toggle-group" role="group">
    <slot />
  </div>
</template>
<style>
.ui-toggle-group {
  display: inline-flex;
  border-radius: var(--radius, 0.625rem);
  gap: var(--spacing-gap, 0);
}
.ui-toggle-group button {
  padding-inline: 8px;
}
.ui-toggle-group button[aria-pressed="true"] {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-toggle-group[data-variant="outline"] button {
  border-color: var(--border, light-dark(#e5e5e5, #ffffff1a));
}
.ui-toggle-group:not([data-spaced]) button:not(:last-child) {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}
.ui-toggle-group:not([data-spaced]) button:not(:first-child) {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
  border-left: 0;
}
.ui-toggle-group[data-spaced] {
  gap: 6px;
}
.ui-toggle-group[aria-orientation="vertical"] {
  flex-direction: column;
}
</style>
