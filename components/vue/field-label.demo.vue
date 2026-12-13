<script setup lang="ts">
import FieldLabel from "./field-label.vue"
import Field from "./field.vue"
import Input from "./input.vue"
</script>
<template>
  <Field style="width: min(100%, 20rem)"
    ><FieldLabel for="username">Username</FieldLabel
    ><Input id="username" placeholder="alex"
  /></Field>
</template>
