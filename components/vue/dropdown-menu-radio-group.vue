<script setup lang="ts">
import { provide } from "vue"
const selected = defineModel<string>()
provide("spanui-menu-radio", selected)
</script>
<template>
  <div
    role="group"
    class="ui-dropdown-menu-radio-group"
    data-slot="dropdown-menu-radio-group"
  >
    <slot />
  </div>
</template>
<style>
.ui-dropdown-menu-radio-group {
  min-width: 0;
}
</style>
