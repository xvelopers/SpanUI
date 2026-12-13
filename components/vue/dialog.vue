<script setup lang="ts">
import { XIcon } from "./icons"
import Button from "./button.vue"
import { ref, useId, watchEffect } from "vue"
import { syncDialog } from "../core/dialog"

defineProps<{
  trigger?: string
  title: string
  description?: string
  disabled?: boolean
}>()
const open = defineModel<boolean>("open", { default: false })
const emit = defineEmits<{ close: [value: string] }>()
const el = ref<HTMLDialogElement>()
const id = useId()
watchEffect(() => syncDialog(el.value, open.value))
function show(event: MouseEvent) {
  // Give the native dialog a focus target to restore after a tap in WebKit.
  if (event.currentTarget instanceof HTMLButtonElement)
    event.currentTarget.focus({ preventScroll: true })
  open.value = true
}
function closed() {
  open.value = false
  emit("close", el.value?.returnValue ?? "")
}
</script>
<template>
  <Button
    v-if="trigger != null"
    variant="outline"
    class="ui-dialog"
    aria-haspopup="dialog"
    :disabled="disabled"
    @click="show"
  >
    {{ trigger }}
  </Button>
  <dialog
    ref="el"
    class="ui-dialog-panel"
    :aria-labelledby="id"
    :aria-describedby="description ? id + '-desc' : undefined"
    @close="closed"
  >
    <header>
      <h2 :id="id">{{ title }}</h2>
      <p v-if="description" :id="id + '-desc'">{{ description }}</p>
    </header>
    <slot />
    <Button
      variant="ghost"
      size="icon-xs"
      class="close"
      aria-label="Close"
      @click="el?.close('cancel')"
    >
      <XIcon />
    </Button>
  </dialog>
</template>
<style src="../styles/dialog.css"></style>
