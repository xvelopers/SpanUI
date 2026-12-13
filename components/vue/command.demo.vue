<script setup lang="ts">
import {
  CalculatorIcon,
  CalendarIcon,
  CreditCardIcon,
  SearchIcon,
  SettingsIcon,
  SmileIcon,
  UserRoundIcon,
} from "./icons"
import Command from "./command.vue"
import Kbd from "./kbd.vue"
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
            Profile
            <Kbd>⌘P</Kbd>
          </div>
          <div role="option" data-value="Billing">
            <CreditCardIcon />
            Billing
            <Kbd>⌘B</Kbd>
          </div>
          <div role="option" data-value="Settings">
            <SettingsIcon />
            Settings
            <Kbd>⌘S</Kbd>
          </div>
        </div>
        <div data-empty="" hidden>No results found.</div>
      </div>
    </Command>
  </div>
</template>
