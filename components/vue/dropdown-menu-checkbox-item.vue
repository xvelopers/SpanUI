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
<style src="../styles/dropdown-menu-checkbox-item.css"></style>
