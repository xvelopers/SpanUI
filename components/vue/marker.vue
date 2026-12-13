<script setup lang="ts">
withDefaults(
  defineProps<{ variant?: "default" | "separator" | "bordered" }>(),
  { variant: "default" },
)
</script>
<template>
  <div :data-variant="variant" class="ui-marker" data-slot="marker">
    <slot />
  </div>
</template>
<style>
.ui-marker {
  display: flex;
  align-items: center;
  min-height: 1rem;
  width: 100%;
  gap: 8px;
  font-size: 0.875rem;
  line-height: 1.25rem;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-marker svg {
  width: 1rem;
  height: 1rem;
}
.ui-marker a {
  color: inherit;
  text-underline-offset: 3px;
}
.ui-marker[data-variant="separator"]::before,
.ui-marker[data-variant="separator"]::after {
  content: "";
  flex: 1;
  height: 1px;
  background: var(--border, light-dark(#e5e5e5, #ffffff1a));
  margin-inline: 4px;
}
.ui-marker[data-variant="bordered"] {
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
}
</style>
