<script setup lang="ts">
import Label from "./label.vue"
</script>
<template>
  <Label class="ui-field-label" data-slot="field-label"><slot /></Label>
</template>
<style>
.ui-label.ui-field-label {
  line-height: 1.375;
  align-items: center;
}
.ui-field-label:has(input) {
  line-height: 1.5;
}
</style>
