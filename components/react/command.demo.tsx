import {
  CalculatorIcon,
  CalendarIcon,
  CreditCardIcon,
  SearchIcon,
  SettingsIcon,
  SmileIcon,
  UserRoundIcon,
} from "./icons"
import * as React from "react"

import { Command } from "./command"
import { Kbd } from "./kbd"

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
      <Command>
        <label>
          <SearchIcon />
          <input
            type="text"
            autoComplete="off"
            role="combobox"
            aria-label="Commands"
            placeholder="Type a command or search..."
          />
        </label>
        <div role="listbox" aria-label="Commands">
          <div role="group" aria-label="Suggestions">
            <div role="option" data-value="Calendar">
              <CalendarIcon />
              Calendar
            </div>
            <div role="option" data-value="Search Emoji">
              <SmileIcon />
              Search Emoji
            </div>
            <div role="option" aria-disabled="true" data-value="Calculator">
              <CalculatorIcon />
              Calculator
            </div>
          </div>
          <div role="group" aria-label="Settings">
            <div role="option" data-value="Profile">
              <UserRoundIcon />
              Profile<Kbd>⌘P</Kbd>
            </div>
            <div role="option" data-value="Billing">
              <CreditCardIcon />
              Billing<Kbd>⌘B</Kbd>
            </div>
            <div role="option" data-value="Settings">
              <SettingsIcon />
              Settings<Kbd>⌘S</Kbd>
            </div>
          </div>
          <div data-empty="" hidden>
            No results found.
          </div>
        </div>
      </Command>
    </div>
  )
}
