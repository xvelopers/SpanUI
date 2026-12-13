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

<style>
.ui-multi-select {
  --ms-muted: var(--muted-foreground, light-dark(#6b6b6b, #a1a1a1));
  --ms-radius: calc(var(--radius, 0.625rem) * 0.65);
  --ms-border: var(--input, light-dark(#e5e5e5, #ffffff26));
  width: min(20rem, 100%);
  min-width: 0;
  box-sizing: border-box;
  display: flex;
  gap: 4px;
  align-items: center;
  font-size: 0.875rem;
  line-height: 1.25rem;
  min-height: 2rem;
  padding: 4px 10px;
  border: 1px solid var(--ms-border);
  border-radius: var(--radius, 0.625rem);
  background: light-dark(transparent, rgb(255 255 255 / 4.5%));
  background-clip: padding-box;
  cursor: text;
}
.ui-multi-select:has([data-chip]) {
  padding-inline: 4px;
}
.ui-multi-select:focus-within {
  border-color: var(--ring, #a1a1a1);
  box-shadow: 0 0 0 3px
    color-mix(in srgb, var(--ring, #a1a1a1) 50%, transparent);
}
.ui-multi-select:has(input[aria-invalid="true"]) {
  border-color: var(--destructive, #dc2626);
}
.ui-multi-select:has(input:disabled),
.ui-multi-select [aria-disabled="true"] {
  opacity: 0.5;
  cursor: not-allowed;
}
.ui-multi-select [role="status"] {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.ui-multi-select [data-values] {
  display: flex;
  flex: 1;
  min-width: 0;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
}
.ui-multi-select [data-chip] {
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  max-width: 100%;
  gap: 4px;
  min-height: 21px;
  padding-inline: 6px;
  line-height: 1rem;
  background: var(--muted, light-dark(#f5f5f5, #262626));
  border-radius: calc(var(--radius, 0.625rem) * 0.6);
  font-size: 0.75rem;
  font-weight: 500;
}
.ui-multi-select [data-chip]:has(button) {
  padding-inline-end: 0;
}
.ui-multi-select [data-chip] span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ui-multi-select input {
  flex: 1 1 4rem;
  min-width: 0;
  height: 20px;
  box-sizing: border-box;
  background: transparent;
  color: inherit;
  font: inherit;
  padding: 0;
  border: 0;
  outline: 0;
}
.ui-multi-select input::placeholder {
  color: var(--ms-muted);
}
.ui-multi-select button {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: calc(var(--ms-radius) * 0.7);
  padding: 0;
  background: transparent;
  border: 0;
  color: var(--ms-muted);
  cursor: pointer;
}
.ui-multi-select [data-remove] {
  width: 24px;
  margin-inline-start: -4px;
}
.ui-multi-select:not(:focus-within, :hover):has([data-remove]) > button {
  visibility: hidden;
}
.ui-multi-select button:enabled:hover {
  background: #8882;
  color: inherit;
}
.ui-multi-select svg {
  flex: none;
  width: 16px;
  height: 16px;
}
.ui-multi-select button svg {
  width: 12px;
  height: 12px;
}
.ui-multi-select [role="listbox"] {
  max-height: min(14rem, var(--listbox-height, 100dvh));
  position: fixed;
  inset: auto;
  box-sizing: border-box;
  max-width: calc(100vw - 12px);
  margin: 0;
  padding: 4px;
  border: none;
  border-radius: var(--radius, 0.625rem);
  background: var(--popover, light-dark(white, #171717));
  color: var(--popover-foreground, light-dark(#171717, #fafafa));
  box-shadow:
    0 0 0 1px #8883,
    0 4px 12px #0002;
  overflow: auto;
  overscroll-behavior: contain;
  cursor: default;
  overflow-wrap: anywhere;
}
.ui-multi-select [role="option"]:not([hidden]) {
  display: flex;
  align-items: center;
  gap: 8px;
  position: relative;
  padding-block: 4px;
  padding-inline: 6px 32px;
  border-radius: var(--ms-radius);
  user-select: none;
}
.ui-multi-select [data-active] {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-multi-select [role="option"] > [data-check] {
  position: absolute;
  inset-inline-end: 8px;
  visibility: hidden;
}
.ui-multi-select [aria-selected="true"] > [data-check] {
  visibility: visible;
}
.ui-multi-select small {
  display: block;
  padding: 4px 8px;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--ms-muted);
}
.ui-multi-select [data-empty] {
  padding: 12px;
  color: var(--ms-muted);
  text-align: center;
}
</style>
