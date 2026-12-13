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
<style src="../styles/dropdown-menu-trigger.css"></style>
