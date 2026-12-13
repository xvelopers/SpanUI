<script setup lang="ts">
import Button from "./button.vue"
defineOptions({ name: "DropdownMenuTrigger" })
</script>
<template>
  <Button
    type="button"
    variant="outline"
    aria-haspopup="menu"
    aria-expanded="false"
    class="ui-dropdown-menu ui-dropdown-menu-trigger"
    data-slot="dropdown-menu-trigger"
    ><slot
  /></Button>
</template>
<style>
.ui-dropdown-menu-trigger[aria-expanded="true"] {
  background: var(--accent, light-dark(#f5f5f5, #262626));
}
</style>
