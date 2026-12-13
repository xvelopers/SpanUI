<script setup lang="ts">
import { MinusIcon, PlusIcon } from "./icons"
import { computed, useId } from "vue"
import { type Options, numberControl } from "../core/number-field"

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
<style src="../styles/number-field.css"></style>
