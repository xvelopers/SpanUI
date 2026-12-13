<script setup lang="ts">
import Button from "./button.vue"
import { ref, useId, watchEffect } from "vue"
import { syncDialog } from "../core/dialog"

defineProps<{
  trigger: string
  title: string
  description?: string
  disabled?: boolean
}>()
const open = defineModel<boolean>("open", { default: false })
const emit = defineEmits<{ close: [value: string] }>()
const el = ref<HTMLDialogElement>()
const id = useId()
watchEffect(() => syncDialog(el.value, open.value))
function closed() {
  open.value = false
  emit("close", el.value?.returnValue ?? "")
}
</script>
<template>
  <Button
    variant="outline"
    class="ui-alert-dialog"
    aria-haspopup="dialog"
    :disabled="disabled"
    @click="open = true"
  >
    {{ trigger }}
  </Button>
  <dialog
    ref="el"
    class="ui-alert-dialog-panel"
    role="alertdialog"
    :aria-labelledby="id"
    :aria-describedby="description ? id + '-desc' : undefined"
    @close="closed"
  >
    <header>
      <h2 :id="id">{{ title }}</h2>
      <p v-if="description" :id="id + '-desc'">{{ description }}</p>
    </header>
    <slot />
  </dialog>
</template>
<style src="../styles/alert-dialog.css"></style>
