<script setup lang="ts">
import { EllipsisIcon } from "./icons"
import Breadcrumb from "./breadcrumb.vue"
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
    <Breadcrumb>
      <ol>
        <li><a href="#home">Home</a></li>
        <li>
          <details class="crumb-demo">
            <summary aria-label="Show more links">
              <EllipsisIcon />
            </summary>
            <div>
              <a href="#docs">Docs</a>
              <a href="#examples">Examples</a>
            </div>
          </details>
        </li>
        <li><a href="#components">Components</a></li>
        <li><span aria-current="page">Breadcrumb</span></li>
      </ol>
    </Breadcrumb>
  </div>
</template>

<style>
.crumb-demo {
  position: relative;
}
.crumb-demo summary {
  list-style: none;
  display: grid;
  place-items: center;
  cursor: pointer;
  width: 28px;
  height: 28px;
}
.crumb-demo div {
  position: absolute;
  background: var(--background, light-dark(white, #0a0a0a));
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  padding: 8px;
  border-radius: 8px;
  display: grid;
  gap: 4px;
  z-index: 1;
}
</style>
