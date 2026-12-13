<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon } from "./icons"
import Carousel from "./carousel.vue"
import Button from "./button.vue"
</script>
<template>
  <div
    style="
      width: 100%;
      min-width: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
      gap: 12px;
      font-size: 14px;
      line-height: 20px;
    "
  >
    <Carousel
      aria-label="Examples"
      style="
        width: min(100%, 416px);
        grid-template-columns: 28px minmax(0, 1fr) 28px;
        gap: clamp(8px, 4vw, 25px);
      "
    >
      <Button
        variant="outline"
        size="icon"
        data-prev=""
        type="button"
        aria-label="Previous slide"
      >
        <ChevronLeftIcon />
      </Button>
      <div data-track="">
        <div class="number-slide">1</div>
        <div class="number-slide">2</div>
        <div class="number-slide">3</div>
        <div class="number-slide">4</div>
        <div class="number-slide">5</div>
      </div>
      <Button size="icon" data-next="" type="button" aria-label="Next slide">
        <ChevronRightIcon />
      </Button>
    </Carousel>
  </div>
</template>

<style>
.number-slide {
  display: grid;
  place-items: center;
  aspect-ratio: 310/344;
  font-size: 36px;
  font-weight: 600;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: 14px;
}
</style>
