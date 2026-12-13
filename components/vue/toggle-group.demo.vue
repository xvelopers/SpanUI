<script setup lang="ts">
import { BoldIcon, ItalicIcon, UnderlineIcon } from "./icons"
import ToggleGroup from "./toggle-group.vue"
import Button from "./button.vue"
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
    <ToggleGroup
      aria-label="Formatting"
      data-spaced=""
      data-variant="outline"
      data-multiple="true"
      style="gap: 8px"
    >
      <Button
        variant="ghost"
        type="button"
        aria-label="Bold"
        style="width: 38px"
      >
        <BoldIcon />
      </Button>
      <Button
        variant="ghost"
        type="button"
        aria-label="Italic"
        style="width: 38px"
      >
        <ItalicIcon />
      </Button>
      <Button
        variant="ghost"
        type="button"
        aria-label="Underline"
        style="width: 38px"
      >
        <UnderlineIcon />
      </Button>
    </ToggleGroup>
  </div>
</template>
