<script setup lang="ts">
import Button from "./button.vue"
import { ref, onMounted, onUnmounted, useId } from "vue"
import { connect } from "../core/hover"

defineProps<{ trigger: string; disabled?: boolean }>()
const id = useId()
const button = ref<InstanceType<typeof Button>>()
const popup = ref<HTMLElement>()
let disconnect: (() => void) | undefined
onMounted(() => (disconnect = connect(button.value!.$el, popup.value!, "top", 6)))
onUnmounted(() => disconnect?.())
</script>
<template>
  <Button
    variant="outline"
    class="ui-tooltip"
    ref="button"
    :disabled="disabled"
    aria-expanded="false"
    :aria-describedby="id"
  >
    {{ trigger }}
  </Button>
  <div
    :id="id"
    role="tooltip"
    ref="popup"
    popover="auto"
    class="ui-tooltip-panel"
  >
    <slot />
  </div>
</template>
<style src="../styles/tooltip.css"></style>
