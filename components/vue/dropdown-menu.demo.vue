<script setup lang="ts">
import DropdownMenu from "./dropdown-menu.vue"
import DropdownMenuContent from "./dropdown-menu-content.vue"
import DropdownMenuLabel from "./dropdown-menu-label.vue"
import DropdownMenuShortcut from "./dropdown-menu-shortcut.vue"
import DropdownMenuSub from "./dropdown-menu-sub.vue"
import DropdownMenuSubContent from "./dropdown-menu-sub-content.vue"
import DropdownMenuSubTrigger from "./dropdown-menu-sub-trigger.vue"
import DropdownMenuSeparator from "./dropdown-menu-separator.vue"
import DropdownMenuTrigger from "./dropdown-menu-trigger.vue"
import DropdownMenuItem from "./dropdown-menu-item.vue"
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
    <DropdownMenu
      ><DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent
        ><DropdownMenuLabel>My Account</DropdownMenuLabel>
        <DropdownMenuItem>
          Profile
          <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          Billing
          <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          Settings
          <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>Team</DropdownMenuItem>
        <DropdownMenuSub
          ><DropdownMenuSubTrigger
            >Invite users
            <DropdownMenuShortcut aria-hidden="true"
              >›</DropdownMenuShortcut
            > </DropdownMenuSubTrigger
          ><DropdownMenuSubContent aria-label="Invite users">
            <DropdownMenuItem>Email</DropdownMenuItem>
            <DropdownMenuItem>Message</DropdownMenuItem>
            <DropdownMenuItem>More...</DropdownMenuItem>
          </DropdownMenuSubContent></DropdownMenuSub
        ><DropdownMenuItem
          >New Team
          <DropdownMenuShortcut>⌘+T</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>GitHub</DropdownMenuItem>
        <DropdownMenuItem>Support</DropdownMenuItem>
        <DropdownMenuItem disabled>API</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          Log out
          <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent></DropdownMenu
    >
  </div>
</template>
