<script setup lang="ts" generic="T extends Item">
import { computed, onMounted, onUnmounted, ref, useId } from "vue"
import { CheckIcon, XIcon } from "./icons"
import { setupMultiSelect } from "../core/multi-select"

const props = defineProps<{
  items: T[]
  label: string
  name?: string
  form?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  compact?: boolean
  max?: number
}>()
const values = defineModel<string[]>({ default: () => [] })
const initial = [...values.value]
const root = ref<HTMLDivElement>()
const id = useId()
const chips = computed(() =>
  values.value.map((value) => {
    const item = props.items.find((item) => item.value === value)
    return { value, item, text: item?.label ?? value }
  })
)
const selected = computed(() => new Set(values.value))
const limited = computed(
  () => props.max !== undefined && values.value.length >= props.max
)
const groups = computed(() =>
  Array.from(new Set(props.items.map((item) => item.group ?? "")))
)
function change(next: string[]) {
  values.value = next
}
let disconnect: (() => void) | undefined
onMounted(() => {
  disconnect = setupMultiSelect(root.value!, () => ({
    values: values.value,
    change,
    sync: change,
    reset() {
      const next = initial.filter((key) =>
        props.items.some((item) => item.value === key)
      )
      change(next)
      return next
    },
  }))
})
onUnmounted(() => disconnect?.())
</script>

<script lang="ts">
type Item = {
  value: string
  label: string
  group?: string
  disabled?: boolean
  keywords?: string
}
</script>

<template>
  <div ref="root" class="ui-multi-select" data-slot="multi-select">
    <span :id="id + '-status'" role="status">
      {{ values.length }}
      {{ max !== undefined ? "of " + max + " " : "" }}selected
    </span>
    <div data-values="">
      <template v-if="compact">
        <span v-if="values.length" data-chip="">
          {{ values.length }} selected
        </span>
      </template>
      <template v-else>
        <span v-for="{ value, item, text } in chips" :key="value" data-chip="">
          <span>
            <slot v-if="item" name="chip" :item="item">{{ text }}</slot>
            <template v-else>{{ text }}</template>
          </span>
          <button
            type="button"
            :disabled="disabled"
            :data-remove="value"
            :aria-label="'Remove ' + text"
          >
            <XIcon />
          </button>
        </span>
      </template>
      <input
        role="combobox"
        :aria-label="label"
        :aria-controls="id"
        aria-expanded="false"
        aria-autocomplete="list"
        :aria-required="required"
        :aria-describedby="id + '-status'"
        autocomplete="off"
        :disabled="disabled"
        :placeholder="
          limited
            ? 'Limit reached'
            : (placeholder ?? (values.length ? '' : 'Search\u2026'))
        "
      />
    </div>
    <button
      v-if="values.length"
      type="button"
      :disabled="disabled"
      aria-label="Clear all"
    >
      <XIcon />
    </button>

    <div
      :id="id"
      role="listbox"
      :aria-label="label"
      aria-multiselectable="true"
      popover="manual"
    >
      <div
        v-for="group in groups"
        :key="group"
        :data-group="group"
        :role="group ? 'group' : undefined"
        :aria-label="group || undefined"
      >
        <small v-if="group" aria-hidden="true">{{ group }}</small>
        <div
          v-for="item in items.filter((item) => (item.group ?? '') === group)"
          :key="item.value"
          role="option"
          :id="id + '-option-' + encodeURIComponent(item.value)"
          :data-value="item.value"
          :data-label="item.label"
          :data-keywords="item.keywords"
          :aria-selected="selected.has(item.value)"
          :aria-disabled="
            item.disabled || (limited && !selected.has(item.value))
          "
        >
          <CheckIcon data-check="" />
          <slot name="option" :item="item" :selected="selected.has(item.value)">
            {{ item.label }}
          </slot>
        </div>
      </div>
      <div data-empty="" hidden>
        <slot name="empty">No results found.</slot>
      </div>
    </div>
    <select
      hidden
      multiple
      data-select-proxy=""
      :name="name"
      :form="form"
      :disabled="disabled"
      :required="required"
      @change="
        change(
          Array.from(
            ($event.target as HTMLSelectElement).selectedOptions,
            (option) => option.value
          )
        )
      "
    >
      <option
        v-for="item in items"
        :key="item.value"
        :value="item.value"
        :selected="selected.has(item.value)"
      >
        {{ item.label }}
      </option>
    </select>
  </div>
</template>

<style src="../styles/multi-select.css"></style>
