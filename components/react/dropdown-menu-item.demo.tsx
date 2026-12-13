import * as React from "react"
import { DropdownMenu } from "./dropdown-menu"
import { DropdownMenuTrigger } from "./dropdown-menu-trigger"
import { DropdownMenuItem } from "./dropdown-menu-item"
export default function Example() {
  return (
    <div style={{ display: "grid", placeItems: "center" }}>
      <DropdownMenu>
        <DropdownMenuTrigger>Manage project</DropdownMenuTrigger>
        <DropdownMenuItem>Rename</DropdownMenuItem>
        <DropdownMenuItem>Duplicate</DropdownMenuItem>
        <hr />
        <DropdownMenuItem disabled>Delete</DropdownMenuItem>
      </DropdownMenu>
    </div>
  )
}
