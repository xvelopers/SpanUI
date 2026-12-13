<script setup lang="ts">
import { MinusIcon, PlusIcon } from "./icons"
import { computed, useId } from "vue"

type Options = {
  label: string
  name?: string
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  locale?: string
  formatOptions?: Intl.NumberFormatOptions
}
function numberControl(
  {
    locale = "en-US",
    formatOptions,
    min = -Infinity,
    max = Infinity,
    step = 1,
    disabled,
  }: Options,
  current: number,
  change: (n: number) => void
) {
  const fmt = new Intl.NumberFormat(locale, {
    maximumFractionDigits: Math.max(
      3,
      formatOptions?.minimumFractionDigits ?? 0,
      String(step).split(".")[1]?.length ?? 0
    ),
    ...formatOptions,
  })
  const bound = (n: number) => Math.min(max, Math.max(min, n))
  const value = bound(current)
  const text = fmt.format(value)
  function commit(input: HTMLInputElement) {
    const raw = input.value.trim()
    if (raw === text) return
    const digits = new Intl.NumberFormat(locale, { useGrouping: false })
    const decimal =
      digits.formatToParts(1.1).find((p) => p.type === "decimal")?.value ?? "."
    let s = raw
    for (let d = 0; d < 10; d++) s = s.replaceAll(digits.format(d), String(d))
    for (const part of fmt.formatToParts(-12345.6)) {
      if (part.type === "minusSign") s = s.replaceAll(part.value, "-")
      if (
        ["group", "currency", "percentSign", "unit", "literal"].includes(
          part.type
        )
      )
        s = s.replaceAll(part.value, "")
    }
    s = s.replace(decimal, ".").replace(/\s/g, "")
    const n = Number(s) / (formatOptions?.style === "percent" ? 100 : 1)
    input.value = text
    if (s && Number.isFinite(n)) change(bound(n))
  }
  function move(d: number) {
    change(bound(Number((value + step * d).toPrecision(14))))
  }
  function key(e: KeyboardEvent, input: HTMLInputElement) {
    if (e.isComposing) return
    if (e.key === "Enter") commit(input)
    else if (e.key === "Escape") input.value = text
    else if (e.key === "Home" && Number.isFinite(min)) change(min)
    else if (e.key === "End" && Number.isFinite(max)) change(max)
    else if (e.key === "ArrowUp" || e.key === "ArrowDown")
      move(e.key === "ArrowUp" ? 1 : -1)
    else return
    e.preventDefault()
  }
  return {
    value,
    text,
    key,
    move,
    commit,
    blocked: (d: number) => disabled || (d < 0 ? value <= min : value >= max),
  }
}
const props = defineProps<Options>()
const model = defineModel<number>({ default: 0 })
const id = useId()
const field = computed(() =>
  numberControl(props, model.value, (n) => (model.value = n))
)
</script>
<template>
  <div class="ui-number-field" data-slot="number-field">
    <label :for="id">{{ props.label }}</label>
    <div>
      <input
        :id="id"
        role="spinbutton"
        inputmode="decimal"
        autocomplete="off"
        :disabled="disabled"
        :aria-valuenow="field.value"
        :aria-valuetext="field.text"
        :aria-valuemin="min"
        :aria-valuemax="max"
        :value="field.text"
        @keydown="field.key($event, $event.currentTarget as HTMLInputElement)"
        @blur="field.commit($event.currentTarget as HTMLInputElement)"
      />
      <input
        type="hidden"
        :name="name"
        :value="field.value"
        :disabled="disabled"
      />
      <button
        v-for="d in [-1, 1]"
        type="button"
        :key="d"
        :disabled="field.blocked(d)"
        :aria-label="d < 0 ? 'Decrease' : 'Increase'"
        @click="field.move(d)"
      >
        <MinusIcon v-if="d < 0" /><PlusIcon v-else />
      </button>
    </div>
  </div>
</template>
<style>
.ui-number-field {
  width: min(100%, 194px);
  display: grid;
  gap: 6px;
  color: var(--foreground, light-dark(#0a0a0a, #fafafa));
}
.ui-number-field label {
  font-size: 14px;
  line-height: 14px;
  font-weight: 500;
}
.ui-number-field > div {
  position: relative;
}
.ui-number-field input[role] {
  display: block;
  box-sizing: border-box;
  width: 100%;
  height: 36px;
  border-radius: calc(var(--radius, 0.625rem) * 0.8);
  font: inherit;
  font-size: 14px;
  color: inherit;
  text-align: center;
  padding: 4px 36px;
  background: light-dark(transparent, #ffffff0d);
  border: 1px solid var(--input, var(--border, light-dark(#e5e5e5, #ffffff1a)));
  box-shadow:
    0 1px 3px #0001,
    0 1px 2px #0001;
}
.ui-number-field button {
  position: absolute;
  top: 0;
  inset-inline-start: 0;
  width: 40px;
  height: 36px;
  display: grid;
  place-items: center;
  border: none;
  background: none;
  color: inherit;
  border-radius: calc(var(--radius, 0.625rem) * 0.8);
  cursor: pointer;
  touch-action: manipulation;
}
.ui-number-field button:last-child {
  inset-inline-start: auto;
  inset-inline-end: 0;
}
.ui-number-field :disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.ui-number-field :focus-visible {
  outline: 2px solid var(--ring, #a1a1a1);
  outline-offset: 1px;
}
.ui-number-field button:active:enabled {
  transform: scale(0.88);
}
@media (prefers-reduced-motion: no-preference) {
  .ui-number-field button {
    transition: transform 0.15s;
  }
}
</style>
