<script setup lang="ts">
import FieldSet from "./field-set.vue"
import FieldLegend from "./field-legend.vue"
import Field from "./field.vue"
import FieldLabel from "./field-label.vue"
import Input from "./input.vue"
</script>
<template>
  <div style="width: min(100%, 20rem)">
    <FieldSet
      ><FieldLegend>Shipping address</FieldLegend
      ><Field
        ><FieldLabel for="street">Street</FieldLabel
        ><Input
          id="street"
          autoComplete="street-address"
          placeholder="12 Market Street" /></Field
    ></FieldSet>
  </div>
</template>
