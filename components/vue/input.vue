<script setup lang="ts">
const model = defineModel<string | number>()
</script>

<template>
  <input
    v-if="$attrs.type === 'file'"
    class="ui-input"
    data-slot="input"
    type="file"
  />
  <input v-else class="ui-input" data-slot="input" v-model="model" />
</template>

<style src="../styles/input.css"></style>
