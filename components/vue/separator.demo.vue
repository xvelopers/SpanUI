<script setup lang="ts">
import Separator from "./separator.vue"
</script>
<template>
  <div
    style="
      display: grid;
      gap: 16px;
      max-width: 24rem;
      font-size: 14px;
      line-height: 20px;
    "
  >
    <div>
      <div style="font-weight: 500; line-height: 1; margin-bottom: 6px">
        SpanUI
      </div>
      <div style="color: light-dark(#737373, #a1a1a1)">
        The Foundation for your Design System
      </div>
    </div>
    <Separator />
    <div>
      A set of beautifully designed components that you can customize, extend,
      and build on.
    </div>
  </div>
</template>
