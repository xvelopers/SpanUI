<template>
  <div dir="auto" class="ui-direction" data-slot="direction"><slot /></div>
</template>
<style>
.ui-direction {
  unicode-bidi: isolate;
  text-align: start;
  min-width: 0;
}
</style>
