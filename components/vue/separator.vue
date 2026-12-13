<script setup lang="ts">
withDefaults(defineProps<{ orientation?: "horizontal" | "vertical" }>(), {
  orientation: "horizontal",
})
</script>

<template>
  <div
    class="ui-separator"
    data-slot="separator"
    role="separator"
    :aria-orientation="orientation"
  >
    <slot />
  </div>
</template>

<style>
.ui-separator {
  flex-shrink: 0;
  background: var(--border, light-dark(#e5e5e5, #ffffff1a));
}
.ui-separator[aria-orientation="horizontal"] {
  width: 100%;
  height: 1px;
}
.ui-separator[aria-orientation="vertical"] {
  width: 1px;
  align-self: stretch;
}
</style>
