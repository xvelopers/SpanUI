<script setup lang="ts">
import Menubar from "./menubar.vue"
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
    <Menubar aria-label="Main" style="width: min(100%, 288px)">
      <details>
        <summary>File</summary>
        <div role="menu">
          <button type="button" role="menuitem">New Tab</button>
          <button type="button" role="menuitem">New Window</button>
          <button type="button" role="menuitem">Print</button>
        </div>
      </details>
      <details>
        <summary>Edit</summary>
        <div role="menu">
          <button type="button" role="menuitem">Undo</button>
          <button type="button" role="menuitem">Redo</button>
        </div>
      </details>
      <details>
        <summary>View</summary>
        <div role="menu">
          <button type="button" role="menuitem">Zoom In</button>
          <button type="button" role="menuitem">Zoom Out</button>
        </div>
      </details>
      <details>
        <summary>Profiles</summary>
        <div role="menu">
          <button type="button" role="menuitem">Alex</button>
          <button type="button" role="menuitem">Sam</button>
        </div>
      </details>
    </Menubar>
  </div>
</template>
