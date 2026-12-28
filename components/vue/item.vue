<script setup lang="ts">
withDefaults(
  defineProps<{
    as?: "div" | "button" | "a"
    variant?: "default" | "outline" | "muted"
    size?: "default" | "sm" | "xs"
  }>(),
  { as: "div", variant: "default", size: "default" }
)
</script>
<template>
  <component
    :is="as"
    :type="as === 'button' ? 'button' : undefined"
    :data-variant="variant"
    :data-size="size"
    class="ui-item"
    data-slot="item"
  >
    <slot />
  </component>
</template>
<style src="../styles/item.css"></style>
