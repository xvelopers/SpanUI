<script setup lang="ts">
import Resizable from "./resizable.vue"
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
    <Resizable
      class="panel-demo"
      style="width: min(100%, 24rem); height: 15rem"
    >
      <div>One</div>
      <div role="separator" aria-label="Resize columns" />
      <Resizable
        data-direction="vertical"
        data-initial="25"
        style="border: 0; border-radius: 0"
      >
        <div>Two</div>
        <div role="separator" aria-label="Resize rows" />
        <div>Three</div>
      </Resizable>
    </Resizable>
  </div>
</template>

<style>
.panel-demo div:not(.ui-resizable, [role]) {
  display: grid;
  place-items: center;
  font-size: 16px;
  font-weight: 600;
}
.panel-demo > [role="separator"]::after {
  content: "";
  width: 4px;
  height: 24px;
}
.panel-demo .ui-resizable > [role="separator"]::after {
  content: "";
  width: 4px;
  height: 24px;
}
</style>
