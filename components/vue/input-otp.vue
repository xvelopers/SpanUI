<script setup lang="ts">
import { otpPattern, otpValue } from "../core/input-otp"

defineOptions({ name: "InputOTP", inheritAttrs: false })
const props = withDefaults(
  defineProps<{ alphanumeric?: boolean; length?: number }>(),
  { length: 6 }
)
const code = defineModel<string>({ default: "" })
function update(event: Event) {
  const input = event.target as HTMLInputElement
  input.value = otpValue(input.value, props.length, props.alphanumeric)
  code.value = input.value
}
</script>
<template>
  <div class="ui-input-otp" dir="ltr">
    <input
      autocomplete="one-time-code"
      :inputmode="alphanumeric ? 'text' : 'numeric'"
      aria-label="One-time code"
      v-bind="$attrs"
      type="text"
      :pattern="otpPattern(length, alphanumeric)"
      :value="code"
      @input="update"
      @click="
        ($event.target as HTMLInputElement).setSelectionRange(
          code.length,
          code.length
        )
      "
    />
    <slot :code="code"
      ><span
        v-for="i in length"
        :key="i"
        aria-hidden="true"
        :data-active="Math.min(code.length, length - 1) === i - 1"
      >
        {{ code[i - 1] }}
      </span></slot
    >
  </div>
</template>
<style src="../styles/input-otp.css"></style>
