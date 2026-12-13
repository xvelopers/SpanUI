<script setup lang="ts">
import { ChevronDownIcon } from "./icons"
import { ref, useId, watch, watchEffect } from "vue"
import { type Item, openMenu, onKey } from "../core/select"

defineOptions({ inheritAttrs: false })
withDefaults(
  defineProps<{
    items: Item[]
    alignItemWithTrigger?: boolean
    label?: string
    required?: boolean
    name?: string
    form?: string
    placeholder?: string
    disabled?: boolean
    size?: "sm" | "default"
  }>(),
  { alignItemWithTrigger: true }
)
const selected = defineModel<string>({ default: "" })
const menu = ref<HTMLDivElement>()
const trigger = ref<HTMLButtonElement>()
const id = useId()
const proxy = ref<HTMLSelectElement>()
const invalid = ref(false)
const initial = selected.value
watch(selected, (value) => {
  if (value) invalid.value = false
})
watchEffect((cleanup) => {
  const form = trigger.value?.form
  if (!form) return
  function reset(event: Event) {
    queueMicrotask(() => {
      if (event.defaultPrevented) return
      invalid.value = false
      if (proxy.value?.name && proxy.value.closest("form[data-spanui-form]"))
        return
      selected.value = initial
      if (proxy.value) proxy.value.value = initial
    })
  }
  form.addEventListener("reset", reset)
  cleanup(() => form.removeEventListener("reset", reset))
})
function showInvalid() {
  invalid.value = true
  trigger.value?.focus()
}
function choose(item: Item) {
  if (item.disabled) return
  menu.value?.hidePopover()
  if (proxy.value && item.value !== selected.value) {
    proxy.value.value = item.value
    proxy.value.dispatchEvent(new Event("input", { bubbles: true }))
  }
  selected.value = item.value
}
function hover(event: PointerEvent, item: Item) {
  if (!item.disabled && event.pointerType === "mouse")
    (event.currentTarget as HTMLElement).focus({ preventScroll: true })
}
</script>
<template>
  <button
    :aria-required="required"
    :aria-invalid="invalid || undefined"
    v-bind="$attrs"
    ref="trigger"
    class="ui-select"
    data-slot="select-trigger"
    :data-placeholder="!selected || undefined"
    :data-size="size"
    type="button"
    role="combobox"
    :disabled="disabled"
    aria-haspopup="listbox"
    aria-expanded="false"
    :aria-controls="id"
    :popovertarget="id"
    @click.prevent="openMenu(trigger!, menu!)"
    @keydown="onKey($event, trigger!, menu!)"
  >
    <span>
      {{
        items.find((i) => i.value === selected)?.label ??
        placeholder ??
        "Select…"
      }}
    </span>
    <ChevronDownIcon />
  </button>
  <div
    ref="menu"
    :id="id"
    role="listbox"
    popover="auto"
    class="ui-select-menu"
    :data-align-item="alignItemWithTrigger"
    data-slot="select-content"
    :aria-label="label || ($attrs['aria-label'] as string)"
  >
    <small v-if="label">{{ label }}</small>
    <template v-for="(i, index) in items" :key="i.value">
      <small v-if="i.group && items[index - 1]?.group !== i.group">
        {{ i.group }}
      </small>
      <div
        role="option"
        tabindex="-1"
        :aria-selected="selected === i.value"
        :aria-disabled="i.disabled"
        @pointermove="hover($event, i)"
        @click="choose(i)"
      >
        {{ i.label }}
      </div>
    </template>
  </div>
  <select
    v-if="name || required"
    data-select-proxy=""
    @spanui-sync="selected = ($event.target as HTMLSelectElement).value"
    hidden
    tabindex="-1"
    ref="proxy"
    :name="name"
    :form="form"
    :disabled="disabled"
    :required="required"
    v-model="selected"
    @invalid.prevent="showInvalid"
  >
    <option value=""></option>
    <option
      v-for="item in items.filter((item) => item.value)"
      :key="item.value"
      :value="item.value"
      :disabled="item.disabled"
    >
      {{ item.label }}
    </option>
  </select>
</template>

<style src="../styles/select.css"></style>
