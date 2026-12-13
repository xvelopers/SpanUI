<script setup lang="ts">
import DropdownMenu from "./dropdown-menu.vue"
import DropdownMenuTrigger from "./dropdown-menu-trigger.vue"
import DropdownMenuItem from "./dropdown-menu-item.vue"
</script>
<template>
  <div style="display: grid; place-items: center">
    <DropdownMenu
      ><DropdownMenuTrigger size="sm" variant="outline"
        >Actions</DropdownMenuTrigger
      ><DropdownMenuItem>Edit</DropdownMenuItem
      ><DropdownMenuItem>Duplicate</DropdownMenuItem></DropdownMenu
    >
  </div>
</template>
