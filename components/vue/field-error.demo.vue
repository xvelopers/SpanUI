<script setup lang="ts">
import FieldError from "./field-error.vue"
import Field from "./field.vue"
import Input from "./input.vue"
import FieldLabel from "./field-label.vue"
</script>
<template>
  <div style="width: min(100%, 20rem)">
    <Field>
      <FieldLabel for="contact-email">Email</FieldLabel>
      <Input
        id="contact-email"
        type="email"
        placeholder="you@example.com"
        aria-invalid="true"
        aria-describedby="email-error"
      />
      <FieldError id="email-error">Enter a valid email address.</FieldError>
    </Field>
  </div>
</template>
