<script setup lang="ts">
defineOptions({ name: "Label" })
</script>
<template>
  <label class="ui-label" data-slot="label"><slot /></label>
</template>

<style>
.ui-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font: inherit;
  font-size: 0.875rem;
  line-height: 1;
  font-weight: 500;
  user-select: none;
}
.ui-label[hidden] {
  display: none;
}
.ui-label:has(:disabled),
:disabled + .ui-label,
[data-disabled="true"] .ui-label {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
