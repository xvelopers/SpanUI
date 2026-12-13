<script setup lang="ts">
import {
  ArchiveIcon,
  ArrowLeftIcon,
  CalendarPlusIcon,
  CheckIcon,
  ClockIcon,
  EllipsisIcon,
} from "./icons"
import DropdownMenu from "./dropdown-menu.vue"
import DropdownMenuTrigger from "./dropdown-menu-trigger.vue"
import DropdownMenuItem from "./dropdown-menu-item.vue"
import ButtonGroup from "./button-group.vue"
import Button from "./button.vue"
</script>
<template>
  <div
    style="
      width: 100%;
      min-width: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
      gap: 12px;
      font-size: 14px;
      line-height: 20px;
    "
  >
    <div
      style="display: flex; gap: 8px; flex-wrap: wrap; justify-content: center"
    >
      <ButtonGroup>
        <Button
          variant="outline"
          size="icon"
          type="button"
          aria-label="Back"
          style="padding: 0"
        >
          <ArrowLeftIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Message actions">
        <Button variant="outline" type="button">Archive</Button>
        <Button variant="outline" type="button">Report</Button>
      </ButtonGroup>
      <ButtonGroup data-align="end" aria-label="Snooze options">
        <Button variant="outline" type="button">Snooze</Button>
        <DropdownMenu
          ><DropdownMenuTrigger aria-label="More actions" size="icon"
            ><EllipsisIcon /></DropdownMenuTrigger
          ><DropdownMenuItem> <CheckIcon />Mark as Read</DropdownMenuItem
          ><DropdownMenuItem> <ArchiveIcon />Archive </DropdownMenuItem>
          <hr />
          <DropdownMenuItem> <ClockIcon />Snooze</DropdownMenuItem
          ><DropdownMenuItem>
            <CalendarPlusIcon />Add to Calendar
          </DropdownMenuItem></DropdownMenu
        >
      </ButtonGroup>
    </div>
  </div>
</template>
