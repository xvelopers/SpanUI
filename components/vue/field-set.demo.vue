<script setup lang="ts">
import FieldSet from "./field-set.vue"
import FieldLegend from "./field-legend.vue"
import Field from "./field.vue"
import Input from "./input.vue"
import FieldLabel from "./field-label.vue"
</script>
<template>
  <div style="width: min(100%, 20rem)">
    <FieldSet>
      <FieldLegend>Contact details</FieldLegend>
      <Field
        ><FieldLabel for="name">Name</FieldLabel
        ><Input id="name" placeholder="Alex Morgan"
      /></Field>
      <Field
        ><FieldLabel for="email">Email</FieldLabel
        ><Input id="email" type="email" placeholder="alex@example.com"
      /></Field>
    </FieldSet>
  </div>
</template>
