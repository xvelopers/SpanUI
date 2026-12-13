<script setup lang="ts">
const model = defineModel<string>()
</script>

<template>
  <textarea class="ui-textarea" data-slot="textarea" v-model="model" />
</template>

<style src="../styles/textarea.css"></style>
