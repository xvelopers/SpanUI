import {
  ArchiveIcon,
  ArrowLeftIcon,
  CalendarPlusIcon,
  CheckIcon,
  ClockIcon,
  EllipsisIcon,
} from "./icons"
import * as React from "react"

import { DropdownMenu } from "./dropdown-menu"
import { DropdownMenuTrigger } from "./dropdown-menu-trigger"
import { DropdownMenuItem } from "./dropdown-menu-item"
import { ButtonGroup } from "./button-group"
import { Button } from "./button"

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
      <div
        style={{
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        <ButtonGroup>
          <Button
            variant="outline"
            size="icon"
            type="button"
            aria-label="Back"
            style={{ padding: "0" }}
          >
            <ArrowLeftIcon />
          </Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Message actions">
          <Button variant="outline" type="button">
            Archive
          </Button>
          <Button variant="outline" type="button">
            Report
          </Button>
        </ButtonGroup>
        <ButtonGroup data-align="end" aria-label="Snooze options">
          <Button variant="outline" type="button">
            Snooze
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger aria-label="More actions" size="icon">
              <EllipsisIcon />
            </DropdownMenuTrigger>
            <DropdownMenuItem>
              <CheckIcon />
              Mark as Read
            </DropdownMenuItem>
            <DropdownMenuItem>
              <ArchiveIcon />
              Archive
            </DropdownMenuItem>
            <hr />
            <DropdownMenuItem>
              <ClockIcon />
              Snooze
            </DropdownMenuItem>
            <DropdownMenuItem>
              <CalendarPlusIcon />
              Add to Calendar
            </DropdownMenuItem>
          </DropdownMenu>
        </ButtonGroup>
      </div>
    </div>
  )
}
