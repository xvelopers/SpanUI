<script setup lang="ts">
withDefaults(defineProps<{ code: string; index: number; length?: number }>(), {
  length: 6,
})
</script>
<template>
  <span
    aria-hidden="true"
    :data-active="Math.min(code.length, length - 1) === index"
    class="ui-input-otp-slot"
    data-slot="input-otp-slot"
    >{{ code[index] }}</span
  >
</template>
<style>
.ui-input-otp-slot {
  min-width: 0;
}
</style>
