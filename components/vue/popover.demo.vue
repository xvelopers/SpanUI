<script setup lang="ts">
import Popover from "./popover.vue"
import Input from "./input.vue"
import Label from "./label.vue"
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
    <Popover trigger="Open popover">
      <strong>Dimensions</strong>
      <p>Set the dimensions for the layer.</p>
      <Label>
        Width
        <Input model-value="100%" />
      </Label>
      <Label>
        Max. width
        <Input model-value="300px" />
      </Label>
      <Label>
        Height
        <Input model-value="25px" />
      </Label>
      <Label>
        Max. height
        <Input model-value="none" />
      </Label>
    </Popover>
  </div>
</template>
