<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon } from "./icons"
import Pagination from "./pagination.vue"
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
    <Pagination>
      <a href="?page=1" aria-label="Previous page">
        <ChevronLeftIcon />
        <span>Previous</span>
      </a>
      <a href="?page=1">1</a>
      <a href="?page=2" aria-current="page">2</a>
      <a href="?page=3">3</a>
      <span style="display: grid; place-items: center; width: 32px">•••</span>
      <a href="?page=3" aria-label="Next page">
        Next
        <ChevronRightIcon />
      </a>
    </Pagination>
  </div>
</template>
