import * as React from "react"

import { DropdownMenu } from "./dropdown-menu"
import { DropdownMenuContent } from "./dropdown-menu-content"
import { DropdownMenuLabel } from "./dropdown-menu-label"
import { DropdownMenuShortcut } from "./dropdown-menu-shortcut"
import { DropdownMenuSub } from "./dropdown-menu-sub"
import { DropdownMenuSubContent } from "./dropdown-menu-sub-content"
import { DropdownMenuSubTrigger } from "./dropdown-menu-sub-trigger"
import { DropdownMenuSeparator } from "./dropdown-menu-separator"
import { DropdownMenuTrigger } from "./dropdown-menu-trigger"
import { DropdownMenuItem } from "./dropdown-menu-item"

export default function Example() {
  return (
    <div
      style={{
        width: "100%",
        minWidth: "0",
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr)",
        justifyItems: "center",
        gap: "12px",
        fontSize: "14px",
        lineHeight: "20px",
      }}
    >
      <DropdownMenu>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuItem>
            Profile<DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            Billing<DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            Settings<DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Team</DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              Invite users
              <DropdownMenuShortcut aria-hidden="true">›</DropdownMenuShortcut>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent aria-label="Invite users">
              <DropdownMenuItem>Email</DropdownMenuItem>
              <DropdownMenuItem>Message</DropdownMenuItem>
              <DropdownMenuItem>More...</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuItem>
            New Team<DropdownMenuShortcut>⌘+T</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>GitHub</DropdownMenuItem>
          <DropdownMenuItem>Support</DropdownMenuItem>
          <DropdownMenuItem disabled>API</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            Log out<DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
