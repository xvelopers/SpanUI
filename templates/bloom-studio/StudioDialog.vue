<script setup lang="ts">
import Dialog from "./spanui/components/dialog.vue"

defineProps<{ title: string }>()
defineEmits<{ close: [] }>()
</script>

<template>
  <Dialog :open="true" :title="title" @close="$emit('close')">
    <slot />
  </Dialog>
</template>

<style scoped>
:slotted(form) {
  display: grid;
  gap: 10px;
}
</style>
