<script setup lang="ts">
import DropdownMenu from "./dropdown-menu.vue"
import DropdownMenuTrigger from "./dropdown-menu-trigger.vue"
import DropdownMenuItem from "./dropdown-menu-item.vue"
</script>
<template>
  <div style="display: grid; place-items: center">
    <DropdownMenu
      ><DropdownMenuTrigger>Manage project</DropdownMenuTrigger
      ><DropdownMenuItem>Rename</DropdownMenuItem
      ><DropdownMenuItem>Duplicate</DropdownMenuItem>
      <hr />
      <DropdownMenuItem disabled>Delete</DropdownMenuItem></DropdownMenu
    >
  </div>
</template>
