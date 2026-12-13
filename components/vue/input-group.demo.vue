<script setup lang="ts">
import { SearchIcon } from "./icons"
import InputGroup from "./input-group.vue"
import Input from "./input.vue"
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
    <InputGroup style="width: min(100%, 20rem)">
      <span>
        <SearchIcon />
      </span>
      <Input aria-label="Search" placeholder="Search..." />
      <span>12 results</span>
    </InputGroup>
  </div>
</template>
