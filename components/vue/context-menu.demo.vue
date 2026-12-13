<script setup lang="ts">
import ContextMenu from "./context-menu.vue"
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
    <ContextMenu trigger="Right click here">
      <button role="menuitem" type="button">
        Back
        <Kbd>⌘[</Kbd>
      </button>
      <button role="menuitem" type="button" disabled>
        Forward
        <Kbd>⌘]</Kbd>
      </button>
      <button role="menuitem" type="button">
        Reload
        <Kbd>⌘R</Kbd>
      </button>
      <button
        role="menuitem"
        type="button"
        aria-haspopup="menu"
        aria-expanded="false"
      >
        More Tools
        <Kbd aria-hidden="true">›</Kbd>
      </button>
      <div
        role="menu"
        popover="auto"
        class="ui-context-menu-panel"
        aria-label="More Tools"
      >
        <button role="menuitem" type="button">Save Page As...</button>
        <button role="menuitem" type="button">Create Shortcut...</button>
        <button role="menuitem" type="button">Developer Tools</button>
      </div>
      <hr />
      <button role="menuitem" type="button">
        Show Bookmarks
        <Kbd>✓</Kbd>
      </button>
      <button role="menuitem" type="button">Show Full URLs</button>
      <hr />
      <strong>People</strong>
      <button role="menuitem" type="button">
        Pedro Duarte
        <Kbd>✓</Kbd>
      </button>
      <button role="menuitem" type="button">Colm Tuite</button>
    </ContextMenu>
  </div>
</template>
