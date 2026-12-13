<script setup lang="ts">
import HoverCard from "./hover-card.vue"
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
    <HoverCard trigger="Hover Here">
      <strong>@nextjs</strong>
      <p style="color: inherit">
        The React Framework – created and maintained by @vercel.
      </p>
      <span
        style="
          font-size: 12px;
          line-height: 16px;
          color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
        "
      >
        Joined December 2021
      </span>
    </HoverCard>
  </div>
</template>
