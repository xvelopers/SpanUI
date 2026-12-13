<script setup lang="ts">
import Spinner from "./spinner.vue"
</script>
<template>
  <div
    style="
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      line-height: 20px;
      width: min(100%, 20rem);
      padding: 11px 13px;
      box-sizing: border-box;
      background: light-dark(#f5f5f580, #26262680);
      border-radius: 16px;
    "
  >
    <Spinner />
    <span style="font-weight: 500">Processing payment...</span>
    <span style="margin-inline-start: auto; font-weight: 500">$100.00</span>
  </div>
</template>
