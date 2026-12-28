<script setup lang="ts">
import Badge from "./spanui/components/badge.vue"
defineProps<{
  status?: string
  variant?: "secondary" | "warning" | "destructive"
}>()
const tones = {
  Active: "success",
  Completed: "success",
  Production: "info",
  Lead: "info",
  High: "warning",
  Draft: "warning",
  Review: "pending",
  Pending: "pending",
  Overdue: "destructive",
} as const
function tone(status?: string) {
  return status && Object.hasOwn(tones, status)
    ? tones[status as keyof typeof tones]
    : "secondary"
}
</script>
<template>
  <Badge :variant="variant ?? tone(status)"><slot /></Badge>
</template>
