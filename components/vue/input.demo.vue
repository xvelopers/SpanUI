<script setup lang="ts">
import Input from "./input.vue"
import Label from "./label.vue"
</script>
<template>
  <Label
    style="
      display: grid;
      width: min(100%, 20rem);
      gap: 0.5rem;
      font-size: 0.875rem;
      font-weight: 500;
      line-height: 20px;
    "
  >
    API Key
    <Input style="font-weight: 400" type="password" placeholder="sk-..." />
    <span style="color: light-dark(#737373, #a1a1a1); font-weight: 400">
      Your API key is encrypted and stored securely.
    </span>
  </Label>
</template>
