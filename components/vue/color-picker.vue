<script setup lang="ts">
import { ref, watch } from "vue"
import { pickerValue, setupColorPicker } from "../core/color-picker"

defineOptions({ inheritAttrs: false })
const props = defineProps<{
  variant?: "default" | "circle" | "swatch" | "inline"
  native?: boolean
  swatchOnly?: boolean
  disabled?: boolean
  label?: string
  name?: string
  form?: string
}>()
const model = defineModel<string>({ default: "#000000" })
const root = ref<HTMLSpanElement>()
let picker: ReturnType<typeof setupColorPicker> | undefined
watch(
  [
    root,
    () => props.variant,
    () => props.native,
    () => props.swatchOnly,
    () => props.disabled,
    () => props.label,
    () => props.form,
  ],
  ([node], _, onCleanup) => {
    if (!node) return
    const api = setupColorPicker(node, (initial) => {
      model.value = initial
    })
    picker = api
    onCleanup(() => {
      api.destroy()
      picker = undefined
    })
  },
  { flush: "post" }
)
watch(model, (value) => picker?.sync(value), { flush: "post" })
</script>
<template>
  <span
    ref="root"
    class="ui-color-picker"
    data-slot="color-picker"
    :data-variant="variant || (swatchOnly ? 'swatch' : 'default')"
  >
    <input
      :type="native ? 'color' : 'hidden'"
      :aria-label="label || 'Color'"
      v-bind="$attrs"
      :form="form"
      :name="name"
      :disabled="disabled"
      :value="pickerValue(model, native)"
      @input="model = ($event.currentTarget as HTMLInputElement).value"
    />
  </span>
</template>
<style src="../styles/color-picker.css"></style>
