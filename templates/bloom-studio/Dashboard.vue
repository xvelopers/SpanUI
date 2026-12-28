<script setup lang="ts">
import DashboardMetrics from "./DashboardMetrics.vue"
import DashboardFeed from "./DashboardFeed.vue"
import Stack from "./spanui/layouts/stack.vue"
import Grid from "./spanui/layouts/grid.vue"
</script>
<template>
  <Stack gap="lg">
    <div>
      <h1>Good morning, Maya</h1>
      <p>Here’s what’s happening across Bloom Studio today.</p>
    </div>
    <DashboardMetrics />
    <Grid columns="wide-start" responsive>
      <DashboardFeed recent />
      <DashboardFeed />
    </Grid>
  </Stack>
</template>
