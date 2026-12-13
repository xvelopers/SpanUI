<script setup lang="ts">
import { LoaderCircleIcon } from "./icons"
</script>
<template>
  <LoaderCircleIcon
    class="ui-spinner"
    data-slot="spinner"
    role="status"
    aria-label="Loading"
    :aria-hidden="false"
  />
</template>

<style>
.ui-spinner {
  width: 1rem;
  height: 1rem;
  animation: ui-spin 1s linear infinite;
}
@keyframes ui-spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ui-spinner {
    animation: none;
  }
}
</style>
