<script setup lang="ts">
import Message from "./message.vue"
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
    <section class="conversation-demo">
      <Message align="end">
        <img src="./10.png" alt="You" />
        <div><p>Deploying to prod real quick.</p></div>
      </Message>
      <Message>
        <img src="./02.png" alt="Oliver" />
        <div><p>It's 4:55 PM. On a Friday.</p></div>
      </Message>
      <div>
        <Message align="end">
          <img src="./10.png" alt="You" />
          <div><p>It's a one-line change.</p></div>
        </Message>
        <footer
          style="
            text-align: end;
            margin-inline-end: 52px;
            font-size: 12px;
            margin-top: 8px;
            color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
          "
        >
          Delivered
        </footer>
      </div>
      <div style="position: relative">
        <p style="margin-inline-start: 40px; margin-bottom: 8px">
          It's always a one-line change 😭.
        </p>
        <Message>
          <img src="./02.png" alt="Oliver" />
          <div><p>Alright, let me take a look.</p></div>
        </Message>
        <span
          style="
            position: absolute;
            background: var(--muted, light-dark(#f5f5f5, #262626));
            border: 2px solid var(--background, light-dark(white, #0a0a0a));
            bottom: -20px;
            inset-inline-start: 184px;
            font-size: 12px;
            border-radius: 20px;
            padding: 0 10px;
          "
        >
          🔥
        </span>
      </div>
      <span
        style="color: var(--muted-foreground, light-dark(#737373, #a1a1a1))"
      >
        Oliver is typing...
      </span>
    </section>
  </div>
</template>

<style>
.conversation-demo {
  width: min(100%, 384px);
  display: grid;
  gap: 24px;
  padding-block: 48px;
}
.conversation-demo article {
  align-items: end;
}
.conversation-demo p {
  padding: 12px 14px;
  background: var(--muted, light-dark(#f5f5f5, #262626));
  border-radius: 24px;
  margin: 0;
  width: fit-content;
}
.conversation-demo img {
  filter: grayscale(1);
}
.conversation-demo [data-align="end"] p {
  background: #1447e6;
  color: white;
}
</style>
