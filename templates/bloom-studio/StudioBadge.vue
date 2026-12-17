<script setup lang="ts">
import Badge from "./spanui/components/badge.vue"
</script>

<template>
  <Badge><slot /></Badge>
</template>

<style scoped>
#app .ui-badge {
  font-weight: 400;
  height: 22px;
  letter-spacing: 0.01em;
}
#app .ui-badge :deep(svg) {
  width: 12px;
  height: 12px;
}
#app .stage {
  color: var(--soft);
}
#app .ui-badge.Production {
  background: #eff9ff;
  border-color: #b8e6fe;
  color: #0067ad;
}
#app .ui-badge.Draft {
  background: #fffbeb;
  border-color: #ffe080;
  color: #a23a00;
}
#app .ui-badge.Active {
  background: #ecfdf5;
  border-color: #95f6ca;
  color: #007a56;
}
#app .ui-badge.count {
  background: #fef3c7;
  color: #823100;
}
#app .ui-badge.Lead {
  background: #e7efee;
  color: var(--primary);
  border-color: var(--border);
}
</style>
