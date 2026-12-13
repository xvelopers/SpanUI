<script setup lang="ts">
withDefaults(
  defineProps<{
    as?: "fieldset" | "nav"
    size?: "sm" | "md" | "lg"
    fullWidth?: boolean
    disabled?: boolean
  }>(),
  { as: "fieldset", size: "md" }
)
</script>
<template>
  <component
    :is="as"
    :disabled="as === 'fieldset' && disabled ? true : undefined"
    class="ui-segmented-control"
    data-slot="segmented-control"
    :data-size="size"
    :data-full-width="fullWidth || undefined"
  >
    <slot />
  </component>
</template>
<style src="../styles/segmented-control.css"></style>
