<script setup lang="ts">
import { CalendarIcon, CreditCardIcon, SettingsIcon } from "./icons"
import NavigationMenu from "./navigation-menu.vue"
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
    <NavigationMenu aria-label="Main">
      <details>
        <summary>Getting started</summary>
        <div>
          <a href="#introduction">Introduction</a>
          <a href="#installation">Installation</a>
          <a href="#theming">Theming</a>
        </div>
      </details>
      <details>
        <summary>Components</summary>
        <div>
          <a href="#button">Button</a>
          <a href="#select">Select</a>
          <a href="#tabs">Tabs</a>
        </div>
      </details>
      <details>
        <summary>With Icon</summary>
        <div>
          <a href="#inbox">
            <CreditCardIcon />
            Inbox
          </a>
          <a href="#calendar">
            <CalendarIcon />
            Calendar
          </a>
          <a href="#settings">
            <SettingsIcon />
            Settings
          </a>
        </div>
      </details>
      <a href="#docs" style="font-weight: 500">Docs</a>
    </NavigationMenu>
  </div>
</template>
