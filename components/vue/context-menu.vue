<script setup lang="ts">
import Button from "./button.vue"
import { ref, onMounted, onUnmounted, useId } from "vue"
import { connect } from "../core/context-menu"

defineProps<{ trigger: string; disabled?: boolean }>()
const id = useId()
const button = ref<InstanceType<typeof Button>>()
const popup = ref<HTMLElement>()
let disconnect: (() => void) | undefined
onMounted(() => (disconnect = connect(button.value!.$el, popup.value!)))
onUnmounted(() => disconnect?.())
</script>
<template>
  <Button
    variant="outline"
    class="ui-context-menu"
    ref="button"
    :disabled="disabled"
    aria-expanded="false"
    :aria-controls="id"
    aria-haspopup="menu"
  >
    {{ trigger }}
  </Button>
  <div
    :id="id"
    role="menu"
    ref="popup"
    popover="auto"
    class="ui-context-menu-panel"
  >
    <slot />
  </div>
</template>
<style src="../styles/context-menu.css"></style>
