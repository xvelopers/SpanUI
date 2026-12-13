<script setup lang="ts">
import Card from "./card.vue"
import CardHeader from "./card-header.vue"
import CardFooter from "./card-footer.vue"
import Button from "./button.vue"
</script>
<template>
  <div style="width: min(100%, 20rem)">
    <Card
      ><CardHeader
        ><h3>Save changes?</h3>
        <p>Update your profile on all devices.</p></CardHeader
      ><CardFooter
        ><Button variant="outline">Cancel</Button
        ><Button>Save</Button></CardFooter
      ></Card
    >
  </div>
</template>
