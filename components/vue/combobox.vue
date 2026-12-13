<script setup lang="ts" generic="T extends Item">
import { onMounted, ref, useSlots, watch } from "vue"
import { setupCombobox } from "../core/combobox"

const props = defineProps<{
  items?: T[]
  label?: string
  placeholder?: string
}>()
const root = ref<HTMLDivElement>()
const slots = useSlots()
onMounted(() => {
  // Connect before a parent can focus or search from its mounted hook.
  watch(
    () => props.items !== undefined || !slots.default,
    (_, __, cleanup) => cleanup(setupCombobox(root.value!)),
    { immediate: true, flush: "post" }
  )
})
</script>

<script lang="ts">
type Item = {
  value: string
  label: string
  disabled?: boolean
  keywords?: string
}
</script>
<template>
  <div ref="root" class="ui-combobox" data-slot="combobox">
    <slot>
      <input
        role="combobox"
        autocomplete="off"
        :aria-label="label ?? 'Search'"
        :placeholder="placeholder ?? 'Search…'"
      />
    </slot>
    <div
      v-if="items || !$slots.default"
      role="listbox"
      :aria-label="label ?? 'Search'"
      popover="auto"
    >
      <div
        v-for="item in items"
        :key="item.value"
        role="option"
        :data-value="item.value"
        :data-label="item.label"
        :data-keywords="item.keywords"
        :aria-disabled="item.disabled"
      >
        <slot name="option" :item="item">{{ item.label }}</slot>
      </div>
      <div data-empty="" hidden>
        <slot name="empty">No results found.</slot>
      </div>
    </div>
  </div>
</template>
<style src="../styles/combobox.css"></style>
