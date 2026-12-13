<script setup lang="ts">
import Button from "./button.vue"
import { ref, onMounted, onUnmounted, useId } from "vue"
import { connect } from "../core/hover"

defineProps<{ trigger: string; disabled?: boolean }>()
const id = useId()
const button = ref<InstanceType<typeof Button>>()
const popup = ref<HTMLElement>()
let disconnect: (() => void) | undefined
onMounted(() => (disconnect = connect(button.value!.$el, popup.value!, "bottom", 4)))
onUnmounted(() => disconnect?.())
</script>
<template>
  <Button
    variant="ghost"
    class="ui-hover-card"
    ref="button"
    :disabled="disabled"
    aria-expanded="false"
    :aria-controls="id"
  >
    {{ trigger }}
  </Button>
  <div
    :id="id"
    role="region"
    ref="popup"
    popover="auto"
    class="ui-hover-card-panel"
  >
    <slot />
  </div>
</template>
<style src="../styles/hover-card.css"></style>
