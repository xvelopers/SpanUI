<script setup lang="ts">
import Card from "./card.vue"
import CardHeader from "./card-header.vue"
import Button from "./button.vue"
</script>
<template>
  <div style="width: min(100%, 20rem)">
    <Card
      ><CardHeader
        ><h3>Project settings</h3>
        <p>Manage members and access.</p>
        <Button variant="link" data-slot="card-action">Edit</Button></CardHeader
      ></Card
    >
  </div>
</template>
