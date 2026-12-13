<script setup lang="ts">
import { computed } from "vue"
type Value = string | number | (string | number)[]
const props = withDefaults(
  defineProps<{ size?: "default" | "sm"; modelValue?: Value }>(),
  { size: "default" },
)
const emit = defineEmits<{ "update:modelValue": [value: Value] }>()
const model = computed({
  get: () => props.modelValue,
  set: (value: Value) => emit("update:modelValue", value),
})
</script>

<template>
  <select
    v-if="model === undefined"
    class="ui-native-select"
    data-slot="native-select"
    :data-size="size"
    @change="
      emit('update:modelValue', ($event.target as HTMLSelectElement).value)
    "
  >
    <slot />
  </select>
  <select
    v-else
    class="ui-native-select"
    data-slot="native-select"
    :data-size="size"
    v-model="model"
  >
    <slot />
  </select>
</template>

<style>
.ui-native-select {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: 0.25rem 0.625rem;
  height: 2rem;
  border: 1px solid var(--input, light-dark(#e5e5e5, #ffffff26));
  border-radius: var(--radius, 0.625rem);
  background: light-dark(transparent, #ffffff0b);
  color: inherit;
  font: inherit;
  font-size: 1rem;
  line-height: 1.25rem;
  transition:
    background-color 0.15s,
    border-color 0.15s,
    box-shadow 0.15s;
  width: fit-content;
  font-size: 0.875rem;
  appearance: none;
  padding-inline-end: 2rem;
  cursor: default;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23737373' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-position: right 0.625rem center;
  background-size: 1rem;
  background-repeat: no-repeat;
}
@media (min-width: 48rem) {
  .ui-native-select {
    font-size: 0.875rem;
  }
}
.ui-native-select::placeholder {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  opacity: 1;
}
.ui-native-select:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background-color: color-mix(
    in oklab,
    var(--input, light-dark(#e5e5e5, #ffffff26)) 50%,
    transparent
  );
}
.ui-native-select:focus-visible {
  outline: 0;
  border-color: var(--ring, light-dark(#a1a1a1, #737373));
  box-shadow: 0 0 0 3px
    color-mix(
      in oklab,
      var(--ring, light-dark(#a1a1a1, #737373)) 50%,
      transparent
    );
}
.ui-native-select[aria-invalid="true"] {
  border-color: var(--destructive, light-dark(#dc2626, #ff6467));
  box-shadow: 0 0 0 3px light-dark(#dc262633, #ff646766);
}
@media (forced-colors: active) {
  .ui-native-select:focus-visible {
    outline: 2px solid Highlight;
  }
}
.ui-native-select:dir(rtl) {
  background-position: left 0.625rem center;
}
.ui-native-select[data-size="sm"] {
  height: 1.75rem;
  border-radius: min(calc(var(--radius, 0.625rem) * 0.8), 10px);
  padding-block: 0.125rem;
}
.ui-native-select option,
.ui-native-select optgroup {
  background: Canvas;
  color: CanvasText;
}
.ui-native-select[multiple] {
  height: auto;
  padding-inline-end: 0.625rem;
  background-image: none;
}
@media (forced-colors: active) {
  .ui-native-select {
    appearance: auto;
    background-image: none;
  }
}
@supports (appearance: base-select) {
  .ui-native-select:not([multiple]),
  .ui-native-select:not([multiple])::picker(select) {
    appearance: base-select;
  }
  .ui-native-select:not([multiple]) {
    display: flex;
    width: auto;
    min-width: 8.0625rem;
    justify-content: space-between;
    align-items: center;
    background-image: none;
    padding-inline-end: 0.625rem;
    gap: 1.25rem;
  }
  .ui-native-select::picker-icon {
    content: "";
    width: 0.45rem;
    height: 0.45rem;
    transform: translateY(-2px) rotate(45deg);
    border: solid var(--muted-foreground, light-dark(#737373, #a1a1a1));
    border-width: 0 1.5px 1.5px 0;
  }
  .ui-native-select:not([multiple])::picker(select) {
    margin-block: 4px;
    min-width: max(anchor-size(width), 9rem);
    padding: 4px;
    background: var(--popover, light-dark(white, #171717));
    color: var(--popover-foreground, light-dark(#000, #fafafa));
    border: 0;
    border-radius: var(--radius, 0.625rem);
    box-shadow:
      0 0 0 1px light-dark(#0001, #fff2),
      0 4px 10px -2px #0002;
    font: inherit;
  }
  .ui-native-select:not([multiple]) option {
    padding: 4px 6px;
    min-height: 0;
    line-height: 20px;
    border-radius: calc(var(--radius, 0.625rem) * 0.8);
    background: transparent;
    color: inherit;
    outline-offset: -2px;
    font: inherit;
  }
  .ui-native-select:not([multiple]) option:is(:hover, :focus-visible) {
    background: var(--accent, light-dark(#f5f5f5, #262626));
    color: var(--accent-foreground, light-dark(#171717, #fafafa));
  }
  .ui-native-select option::checkmark {
    order: 1;
    margin-inline-start: auto;
  }
}
</style>
