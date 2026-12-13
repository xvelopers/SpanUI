<script setup lang="ts">
import Card from "./card.vue"
import CardHeader from "./card-header.vue"
import CardContent from "./card-content.vue"
import Progress from "./progress.vue"
</script>
<template>
  <div style="width: min(100%, 20rem)">
    <Card
      ><CardHeader><h3>Storage</h3></CardHeader
      ><CardContent
        ><p>6 GB of 10 GB used</p>
        <Progress :value="60" aria-label="Storage used" /></CardContent
    ></Card>
  </div>
</template>
