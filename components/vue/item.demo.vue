<script setup lang="ts">
import { ChevronRightIcon, CircleCheckIcon } from "./icons"
import Item from "./item.vue"
import Button from "./button.vue"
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
    <div style="width: min(100%, 28rem); display: grid; gap: 24px">
      <Item variant="outline">
        <div>
          <strong>Basic Item</strong>
          <p>A simple item with title and description.</p>
        </div>
        <Button variant="outline">Action</Button>
      </Item>
      <Item variant="outline" size="sm">
        <CircleCheckIcon size="18" />
        <div><strong>Your profile has been verified.</strong></div>
        <ChevronRightIcon size="14" />
      </Item>
    </div>
  </div>
</template>
