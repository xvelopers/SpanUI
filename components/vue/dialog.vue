<script setup lang="ts">
import { XIcon } from "./icons"
import Button from "./button.vue"
import { ref, useId, watchEffect } from "vue"

defineProps<{
  trigger?: string
  title: string
  description?: string
  disabled?: boolean
}>()
const open = defineModel<boolean>("open", { default: false })
const emit = defineEmits<{ close: [value: string] }>()
const el = ref<HTMLDialogElement>()
const id = useId()
watchEffect(() => {
  if (!el.value) return
  if (open.value) {
    el.value.returnValue = ""
    el.value.showModal()
  } else el.value.close()
})
function show(event: MouseEvent) {
  // Give the native dialog a focus target to restore after a tap in WebKit.
  if (event.currentTarget instanceof HTMLButtonElement)
    event.currentTarget.focus({ preventScroll: true })
  open.value = true
}
function closed() {
  open.value = false
  emit("close", el.value?.returnValue ?? "")
}
</script>
<template>
  <Button
    v-if="trigger != null"
    variant="outline"
    class="ui-dialog"
    aria-haspopup="dialog"
    :disabled="disabled"
    @click="show"
  >
    {{ trigger }}
  </Button>
  <dialog
    ref="el"
    class="ui-dialog-panel"
    :aria-labelledby="id"
    :aria-describedby="description ? id + '-desc' : undefined"
    @close="closed"
  >
    <header>
      <h2 :id="id">{{ title }}</h2>
      <p v-if="description" :id="id + '-desc'">{{ description }}</p>
    </header>
    <slot />
    <Button
      variant="ghost"
      size="icon-xs"
      class="close"
      aria-label="Close"
      @click="el?.close('cancel')"
    >
      <XIcon />
    </Button>
  </dialog>
</template>
<style>
.ui-dialog-panel {
  box-sizing: border-box;
  position: fixed;
  max-height: calc(100dvh - 2rem);
  width: min(24rem, 100% - 2rem);
  max-width: 100%;
  margin: auto;
  padding: 1rem;
  background: var(--background, light-dark(#fff, #0a0a0a));
  color: var(--foreground, light-dark(#000, #fafafa));
  border: 0;
  border-radius: calc(var(--radius, 0.625rem) * 1.4);
  box-shadow:
    0 0 0 1px #8883,
    0 8px 24px #0002;
  font: inherit;
  font-size: 0.875rem;
  line-height: 1.25rem;
  overflow: auto;
  overscroll-behavior: contain;
}
.ui-dialog-panel[open] {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.ui-dialog-panel::backdrop {
  background: rgb(0 0 0 / 0.1);
  backdrop-filter: blur(2px);
}
.ui-dialog-panel h2 {
  margin: 0;
  font: inherit;
  font-size: 1rem;
  font-weight: 500;
  padding-inline-end: 1rem;
}
.ui-dialog-panel p {
  margin: 4px 0 0;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-dialog-panel form {
  display: grid;
  gap: 1rem;
}
.ui-dialog-panel label {
  display: grid;
  gap: 6px;
  font-weight: 500;
}
.ui-dialog-panel footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: auto;
  flex-wrap: wrap;
}
.ui-dialog-panel .close {
  position: absolute;
  inset: 8px 8px auto auto;
  min-width: 24px;
  height: 24px;
  padding: 0;
  background: transparent;
  border: 0;
  font-size: 1.25rem;
}
@media (prefers-reduced-motion: no-preference) {
  .ui-dialog-panel,
  .ui-dialog-panel::backdrop {
    opacity: 0;
    transition:
      opacity 150ms ease,
      transform 150ms cubic-bezier(0.32, 0.72, 0, 1);
    transition-property: opacity, transform, display, overlay;
    transition-behavior: allow-discrete;
  }
  .ui-dialog-panel {
    transform: scale(0.95);
  }
  .ui-dialog-panel:not([open]),
  .ui-dialog-panel:not([open])::backdrop {
    pointer-events: none;
  }
  .ui-dialog-panel[open],
  .ui-dialog-panel[open]::backdrop {
    opacity: 1;
    transform: none;
  }
  @starting-style {
    .ui-dialog-panel[open],
    .ui-dialog-panel[open]::backdrop {
      opacity: 0;
    }
    .ui-dialog-panel[open] {
      transform: scale(0.95);
    }
  }
}

.ui-dialog-panel footer {
  margin: 0 -16px -16px;
  padding: 16px;
  background: color-mix(
    in srgb,
    var(--muted, light-dark(#f5f5f5, #262626)) 50%,
    transparent
  );
  border-top: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
}
.ui-dialog-panel h2 {
  line-height: 24px;
}
</style>
