<script setup lang="ts">
import Drawer from "./drawer.vue"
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
    <Drawer
      trigger="Open Drawer"
      title="Pick a delivery time"
      description="We'll prepare your order as soon as possible."
    >
      <form method="dialog" class="delivery-demo">
        <div>
          <label>
            <input type="radio" name="delivery" value="0" checked />
            <span>
              Standard delivery
              <small>Fastest</small>
            </span>
            <span
              style="
                font-weight: 400;
                color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
              "
            >
              25–35 min · Driver assigned now
            </span>
          </label>
          <label>
            <input type="radio" name="delivery" value="1" />
            <span>5:00 PM – 5:15 PM</span>
            <span
              style="
                font-weight: 400;
                color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
              "
            >
              Prep starts at 4:45 PM
            </span>
          </label>
          <label>
            <input type="radio" name="delivery" value="2" />
            <span>5:30 PM – 5:45 PM</span>
            <span
              style="
                font-weight: 400;
                color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
              "
            >
              Good if you're heading home
            </span>
          </label>
          <label>
            <input type="radio" name="delivery" value="3" />
            <span>6:00 PM – 6:15 PM</span>
            <span
              style="
                font-weight: 400;
                color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
              "
            >
              Most popular · High demand
            </span>
          </label>
          <label>
            <input type="radio" name="delivery" value="4" />
            <span>6:30 PM – 6:45 PM</span>
            <span
              style="
                font-weight: 400;
                color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
              "
            >
              Last slot before kitchen closes
            </span>
          </label>
        </div>
        <footer>
          <Button value="confirm" type="submit">Confirm Delivery Time</Button>
          <Button variant="outline" value="cancel" type="submit">Cancel</Button>
        </footer>
      </form>
    </Drawer>
  </div>
</template>

<style>
.ui-drawer-panel:has(.delivery-demo) {
  height: calc(100dvh - 16px);
  max-height: none;
  width: min(384px, 100% - 16px);
  margin-inline: auto;
  bottom: 8px;
  border-radius: 20px;
}
.ui-drawer-panel:has(.delivery-demo) :is(.handle, .close) {
  display: none;
}
.ui-drawer-panel .delivery-demo {
  flex: 1;
  min-height: 0;
  grid-template-rows: minmax(0, 1fr) auto;
}
.delivery-demo > div {
  overflow: auto;
}
.delivery-demo label {
  position: relative;
  cursor: pointer;
  padding: 16px;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: 18px;
  margin-bottom: 8px;
}
.delivery-demo label:has(:checked) {
  background: color-mix(
    in srgb,
    var(--muted, light-dark(#f5f5f5, #262626)) 70%,
    transparent
  );
}
.delivery-demo small {
  background: var(--muted, light-dark(#f5f5f5, #262626));
  border-radius: 12px;
  padding: 2px 8px;
  margin-inline-start: 8px;
}
.delivery-demo input {
  position: absolute;
  inset: 16px 16px auto auto;
  appearance: none;
  border-radius: 50%;
  background: var(--border, light-dark(#e5e5e5, #ffffff26));
  border: 0;
  padding: 0;
  width: 16px;
  height: 16px;
  margin: 0;
}
.delivery-demo input:checked {
  background: radial-gradient(circle, white 3px, black 4px);
}
.delivery-demo footer {
  flex-direction: column;
}
.delivery-demo footer button {
  border-radius: 24px;
}
</style>
