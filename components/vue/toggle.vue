<script setup lang="ts">
import { computed, ref } from "vue"

const props = withDefaults(
  defineProps<{
    variant?: "default" | "outline"
    size?: "default" | "sm" | "lg"
    pressed?: boolean
    defaultPressed?: boolean
  }>(),
  { variant: "default", size: "default", pressed: undefined },
)

const emit = defineEmits<{
  "update:pressed": [pressed: boolean]
  click: [event: MouseEvent]
}>()
const local = ref(props.defaultPressed)
const active = computed(() => props.pressed ?? local.value)
function toggle(event: MouseEvent) {
  emit("click", event)
  if (event.defaultPrevented) return
  const next = !active.value
  if (props.pressed === undefined) local.value = next
  emit("update:pressed", next)
}
</script>

<template>
  <button
    type="button"
    class="ui-toggle"
    data-slot="toggle"
    :data-variant="variant"
    :data-size="size"
    :aria-pressed="active"
    :data-pressed="active ? '' : undefined"
    @click="toggle"
  >
    <slot />
  </button>
</template>

<style src="../styles/toggle.css"></style>
