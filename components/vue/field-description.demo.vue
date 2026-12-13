<script setup lang="ts">
import FieldDescription from "./field-description.vue"
import Field from "./field.vue"
import Input from "./input.vue"
import FieldLabel from "./field-label.vue"
</script>
<template>
  <Field style="width: min(100%, 20rem)"
    ><FieldLabel for="handle">Username</FieldLabel
    ><Input
      id="handle"
      aria-describedby="hint"
      placeholder="alex"
    /><FieldDescription id="hint"
      >Use letters, numbers and underscores.</FieldDescription
    ></Field
  >
</template>
