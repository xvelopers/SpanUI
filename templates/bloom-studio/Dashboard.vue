<script setup lang="ts">
import DashboardMetrics from "./DashboardMetrics.vue"
import DashboardFeed from "./DashboardFeed.vue"
</script>

<template>
  <div class="intro">
    <h1>Good morning, Maya</h1>
    <p>Here s whats happening across Bloom Studio today.</p>
  </div>
  <DashboardMetrics />
  <div class="feeds">
    <DashboardFeed recent />
    <DashboardFeed />
  </div>
</template>

<style scoped>
.feeds {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  align-items: start;
}
.feed:first-child {
  grid-column: span 2;
}
@container (max-width: 925px) {
  .feeds {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .feed:last-child {
    grid-column: span 2;
  }
}
</style>
