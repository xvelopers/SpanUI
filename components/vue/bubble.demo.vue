<script setup lang="ts">
import Bubble from "./bubble.vue"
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
    <div style="display: grid; width: min(24rem, 100%); gap: 32px">
      <Bubble
        align="end"
        style="background: #1447e6; border-radius: 24px; color: white"
      >
        <p style="background: transparent; color: inherit">
          Hey there! what's up?
        </p>
      </Bubble>
      <div style="display: grid; gap: 8px">
        <Bubble variant="muted"><p>Hey! Want to see chat bubbles?</p></Bubble>
        <Bubble variant="muted">
          <p>
            I can group messages, switch sides, and keep the whole thread easy
            to scan.
          </p>
          <span
            style="
              border-radius: 20px;
              background: var(--muted, light-dark(#f5f5f5, #262626));
              box-shadow: 0 0 0 2px
                var(--background, light-dark(white, #0a0a0a));
              margin: -8px 12px 0 auto;
              padding: 2px 8px;
              font-size: 13px;
            "
          >
            🔥
          </span>
        </Bubble>
      </div>
      <Bubble align="end">
        <p style="background: #1447e6; color: white">
          Sure. Hit me with your best demo.
        </p>
      </Bubble>
      <Bubble variant="muted">
        <p>
          Yes. You are reading a demo that is demoing itself. Very meta. Very
          on-brand.
        </p>
        <span
          style="
            border-radius: 20px;
            background: var(--muted, light-dark(#f5f5f5, #262626));
            box-shadow: 0 0 0 2px var(--background, light-dark(white, #0a0a0a));
            margin: -8px 12px 0 auto;
            padding: 2px 8px;
            font-size: 13px;
          "
        >
          👍  🔥  👀  +2
        </span>
      </Bubble>
    </div>
  </div>
</template>
