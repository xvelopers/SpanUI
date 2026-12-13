<script setup lang="ts">
import Button from "./button.vue"
import { ref, onMounted, onUnmounted, useId } from "vue"
import { connect } from "../core/popover"

defineOptions({ inheritAttrs: false })
defineProps<{ trigger?: string; disabled?: boolean }>()
const id = useId()
const button = ref<InstanceType<typeof Button>>()
const popup = ref<HTMLElement>()
let disconnect: (() => void) | undefined
onMounted(() => (disconnect = connect(button.value!.$el, popup.value!)))
onUnmounted(() => disconnect?.())
</script>
<template>
  <Button
    v-bind="$attrs"
    variant="outline"
    class="ui-popover"
    ref="button"
    :disabled="disabled"
    aria-expanded="false"
    :aria-controls="id"
    :popovertarget="id"
  >
    <slot name="trigger">{{ trigger }}</slot>
  </Button>
  <div
    :id="id"
    role="dialog"
    ref="popup"
    popover="auto"
    class="ui-popover-panel"
  >
    <slot />
  </div>
</template>
<style src="../styles/popover.css"></style>
