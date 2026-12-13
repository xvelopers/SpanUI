<script setup lang="ts">
const checked = defineModel<boolean>({ default: false })
</script>
<template>
  <button
    type="button"
    role="menuitemcheckbox"
    tabindex="-1"
    :aria-checked="checked"
    @click="checked = !checked"
    class="ui-dropdown-menu-checkbox-item"
    data-slot="dropdown-menu-checkbox-item"
  >
    <slot />
  </button>
</template>
<style>
.ui-dropdown-menu-checkbox-item {
  &::before {
    content: "✓";
    visibility: hidden;
    width: 1em;
  }
  &[aria-checked="true"]::before {
    visibility: visible;
  }
}
</style>
