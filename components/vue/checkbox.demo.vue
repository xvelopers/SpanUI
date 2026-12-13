<script setup lang="ts">
import Checkbox from "./checkbox.vue"
import Label from "./label.vue"
import { ref } from "vue"
const accepted = ref(true)
</script>
<template>
  <div
    style="
      display: grid;
      gap: 1.3rem;
      width: min(100%, 24rem);
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
    "
  >
    <Label style="display: flex; align-items: center; gap: 8px">
      <Checkbox name="checkbox" />
      Accept terms and conditions
    </Label>
    <Label style="display: flex; align-items: baseline; gap: 8px">
      <Checkbox name="terms" v-model:checked="accepted" />
      <span>
        Accept terms and conditions
        <span
          style="
            display: block;
            font-weight: 400;
            color: light-dark(#737373, #a1a1a1);
          "
        >
          By clicking this checkbox, you agree to the terms.
        </span>
      </span>
    </Label>
    <Label style="display: flex; align-items: center; gap: 8px; opacity: 0.5">
      <Checkbox name="disabled" disabled />
      Enable notifications
    </Label>
    <Label
      style="
        display: flex;
        align-items: baseline;
        gap: 8px;
        padding: 10px;
        border: 1px solid light-dark(#e5e5e5, #ffffff1a);
        border-radius: 10px;
      "
    >
      <Checkbox name="notifications" />
      <span>
        Enable notifications
        <span
          style="
            display: block;
            font-weight: 400;
            color: light-dark(#737373, #a1a1a1);
          "
        >
          You can enable or disable notifications at any time.
        </span>
      </span>
    </Label>
  </div>
</template>
