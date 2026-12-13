<script setup lang="ts">
import { CircleCheckIcon, InfoIcon } from "./icons"
import Alert from "./alert.vue"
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
    <div style="display: grid; gap: 16px; width: min(100%, 28rem)">
      <Alert>
        <CircleCheckIcon />
        <strong>Payment successful</strong>
        <p>
          Your payment of $29.99 has been processed. A receipt has been sent to
          your email address.
        </p>
      </Alert>
      <Alert>
        <InfoIcon />
        <strong>New feature available</strong>
        <p>
          We've added dark mode support. You can enable it in your account
          settings.
        </p>
      </Alert>
    </div>
  </div>
</template>
