<script setup lang="ts">
import Button from "./button.vue"
import {
  Comment,
  cloneVNode,
  h,
  ref,
  onMounted,
  onUnmounted,
  useAttrs,
  useId,
  useSlots,
} from "vue"
import { connect } from "../core/dropdown-menu"

defineOptions({ inheritAttrs: false })
const props = defineProps<{ trigger?: string; disabled?: boolean }>()
const id = useId()
const attrs = useAttrs()
const slots = useSlots()
const popup = ref<HTMLElement>()
let disconnect: (() => void) | undefined
onMounted(() => {
  const panel = popup.value!
  const button = panel.previousElementSibling
  if (button instanceof HTMLButtonElement) disconnect = connect(button, panel)
})
onUnmounted(() => disconnect?.())

// Read the slot once so the trigger and native popover stay adjacent.
const Menu = () => {
  const items = (slots.default?.() ?? []).filter(
    (node) => node.type !== Comment
  )
  const first =
    props.trigger === undefined && !slots.trigger ? items.shift() : undefined
  const target = { "aria-controls": id, popovertarget: id }
  const button = first
    ? cloneVNode(first, {
        ...attrs,
        ...target,
        ...(props.disabled && { disabled: true }),
      })
    : h(
        Button,
        {
          ...attrs,
          ...target,
          variant: "outline",
          class: ["ui-dropdown-menu", attrs.class],
          disabled: props.disabled,
          "aria-expanded": "false",
          "aria-haspopup": "menu",
        },
        () => slots.trigger?.() ?? props.trigger
      )
  return [
    button,
    h(
      "div",
      {
        id,
        role: "menu",
        ref: popup,
        popover: "auto",
        class: "ui-dropdown-menu-panel",
      },
      items
    ),
  ]
}
</script>
<template>
  <Menu />
</template>
<style src="../styles/dropdown-menu.css"></style>
