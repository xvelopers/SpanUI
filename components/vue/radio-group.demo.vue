<script setup lang="ts">
import RadioGroup from "./radio-group.vue"
import Label from "./label.vue"
</script>
<template>
  <RadioGroup aria-label="Density">
    <Label>
      <input type="radio" name="density" value="default" />
      Default
    </Label>
    <Label>
      <input type="radio" name="density" value="comfortable" checked />
      Comfortable
    </Label>
    <Label>
      <input type="radio" name="density" value="compact" />
      Compact
    </Label>
  </RadioGroup>
</template>
