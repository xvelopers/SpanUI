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

<style src="../styles/native-select.css"></style>
