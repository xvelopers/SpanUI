import * as React from "react"
import { DropdownMenu } from "./dropdown-menu"
import { DropdownMenuTrigger } from "./dropdown-menu-trigger"
import { DropdownMenuItem } from "./dropdown-menu-item"
export default function Example() {
  return (
    <div style={{ display: "grid", placeItems: "center" }}>
      <DropdownMenu>
        <DropdownMenuTrigger size="sm" variant="outline">
          Actions
        </DropdownMenuTrigger>
        <DropdownMenuItem>Edit</DropdownMenuItem>
        <DropdownMenuItem>Duplicate</DropdownMenuItem>
      </DropdownMenu>
    </div>
  )
}
