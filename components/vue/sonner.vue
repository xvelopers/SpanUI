<script lang="ts">
import {
  CircleCheckIcon,
  CircleXIcon,
  InfoIcon,
  LoaderCircleIcon,
  TriangleAlertIcon,
  XIcon,
} from "./icons"
const noticeIcons = {
  success: CircleCheckIcon,
  info: InfoIcon,
  warning: TriangleAlertIcon,
  error: CircleXIcon,
  loading: LoaderCircleIcon,
  dismiss: XIcon,
}
function icon(name: keyof typeof noticeIcons) {
  const ns = "http://www.w3.org/2000/svg"
  const svg = document.createElementNS(ns, "svg")
  svg.setAttribute("viewBox", "0 0 24 24")
  svg.setAttribute("aria-hidden", "true")
  for (const [tag, attrs] of noticeIcons[name].nodes) {
    const node = document.createElementNS(ns, tag)
    for (const [key, value] of Object.entries(attrs))
      node.setAttribute(key, value)
    svg.append(node)
  }
  return svg
}
type Position =
  | "top"
  | "bottom"
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right"
type Notice = {
  description?: string
  type?: "success" | "error" | "info" | "warning" | "loading"
  duration?: number
  position?: Position
  action?: { label: string; onClick: () => void }
  dir?: "ltr" | "rtl"
}
type Message = Notice & { title: string; id: symbol }
function send(message: Message) {
  document.dispatchEvent(new CustomEvent("pureui:notify", { detail: message }))
  return () =>
    document.dispatchEvent(
      new CustomEvent("pureui:dismiss", { detail: message.id })
    )
}
export function toast(title: string, options: Notice = {}) {
  return send({ ...options, title, id: Symbol() })
}
toast.promise = function <T>(
  task: Promise<T>,
  labels: {
    loading: string
    success: string | ((value: T) => string)
    error: string
    position?: Position
  }
) {
  const id = Symbol()
  const dismiss = send({
    id,
    title: labels.loading,
    type: "loading",
    duration: 0,
    position: labels.position,
  })
  function settle(title: string, type: "success" | "error") {
    document.dispatchEvent(
      new CustomEvent("pureui:settle", { detail: { id, title, type } })
    )
  }
  task.then(
    (value) =>
      settle(
        typeof labels.success === "function"
          ? labels.success(value)
          : labels.success,
        "success"
      ),
    () => settle(labels.error, "error")
  )
  return dismiss
}

function mount(host: HTMLElement, limit: number) {
  const events = new AbortController()
  const { signal } = events
  const stacks = new Map<string, ReturnType<typeof stack>>()
  function stack(position: string) {
    const panel = document.createElement("div")
    panel.popover = "manual"
    panel.dataset.position = position
    panel.setAttribute("role", "region")
    panel.setAttribute("aria-label", "Notifications")
    host.append(panel)

    const active = new Map<symbol, ReturnType<typeof card>>()
    let hovering = false
    function layout() {
      const all = Array.from(active.values()).reverse()
      const cards = all.slice(0, Math.max(1, limit))
      for (const entry of all) {
        const hidden = !cards.includes(entry)
        entry.item.hidden = hidden
        if (hidden) entry.pause()
      }
      if (!cards.length) return
      const expanded = hovering || panel.matches(":focus-within")
      panel.toggleAttribute("data-expanded", expanded)
      let offset = 0
      const heights = cards.map(
        ({ body }) => parseFloat(getComputedStyle(body).height) + 2
      )
      const front = heights[0]
      panel.style.setProperty("--front-height", front + "px")
      cards.forEach(({ item, pause, resume }, index) => {
        const height = heights[index]
        item.style.setProperty("--offset", offset + "px")
        item.style.setProperty("--height", height + "px")
        item.style.setProperty("--index", String(index))
        item.style.zIndex = String(cards.length - index)
        item.toggleAttribute("data-behind", index > 0)
        offset += height + 14
        if (expanded) pause()
        else resume()
      })
      const total = expanded ? offset - 14 : front + 12 * (cards.length - 1)
      panel.style.setProperty("--stack-height", total + "px")
      panel.toggleAttribute(
        "data-scroll",
        expanded && total > panel.clientHeight + 1
      )
    }
    const resize = new ResizeObserver(layout)
    function flush() {
      if (active.size && !panel.matches(":popover-open")) panel.showPopover()
      layout()
    }
    function card(message: Message) {
      const item = document.createElement("div")
      item.dataset.notice = ""
      const body = document.createElement("div")
      body.dataset.content = ""
      item.append(body)
      let timer = 0,
        remaining = 0,
        start = 0
      function pause() {
        if (!timer) return
        clearTimeout(timer)
        timer = 0
        remaining -= performance.now() - start
      }
      function resume() {
        if (timer || message.duration === 0) return
        start = performance.now()
        timer = window.setTimeout(dismiss, Math.max(0, remaining))
      }
      function dismiss() {
        if (!active.delete(message.id)) return
        pause()
        resize.unobserve(body)
        item.inert = true
        item.removeAttribute("role")
        item.dataset.leaving = ""
        const remove = () => {
          item.remove()
          if (!panel.childElementCount && panel.matches(":popover-open")) {
            panel.hidePopover()
            hovering = false
          }
        }
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) remove()
        else window.setTimeout(remove, 400)
        flush()
      }
      function button(text: string, click: () => void) {
        const el = document.createElement("button")
        el.type = "button"
        el.textContent = text
        el.onclick = click
        body.append(el)
        return el
      }
      function render(next: Message) {
        pause()
        message = next
        remaining = next.duration ?? 4000
        body.replaceChildren()
        const { title, description, type, action, dir } = next
        if (dir) item.dir = dir
        item.setAttribute("role", type === "error" ? "alert" : "status")
        if (type) {
          item.dataset.type = type
          body.append(icon(type))
        }
        const content = document.createElement("div")
        content.textContent = title
        if (description) {
          const p = document.createElement("p")
          p.textContent = description
          content.append(p)
        }
        body.append(content)
        if (action)
          button(action.label, () => {
            dismiss()
            action.onClick()
          })
        const close = button("", dismiss)
        close.setAttribute("aria-label", "Dismiss")
        close.append(icon("dismiss"))
      }
      render(message)
      item.tabIndex = 0
      item.onkeydown = (e) => {
        if (e.key === "Escape") dismiss()
      }
      let origin = 0
      item.onpointerdown = (e) => {
        if (e.button !== 0 || (e.target as Element).closest("button")) return
        origin = e.clientY
        item.setPointerCapture(e.pointerId)
      }
      item.onpointermove = (e) => {
        if (!item.hasPointerCapture(e.pointerId)) return
        item.style.transition = "none"
        item.style.translate = "0 " + (e.clientY - origin) + "px"
      }
      item.onpointercancel = () => {
        item.style.transition = ""
        item.style.translate = ""
      }
      item.onpointerup = (e) => {
        if (!item.hasPointerCapture(e.pointerId)) return
        item.style.transition = ""
        item.style.translate = ""
        if (Math.abs(e.clientY - origin) > 40) dismiss()
      }
      panel.append(item)
      resize.observe(body)
      return { item, body, pause, resume, dismiss, render }
    }
    panel.onpointerenter = () => {
      hovering = true
      layout()
    }
    panel.onpointerleave = () => {
      hovering = false
      layout()
    }
    panel.addEventListener("focusin", layout)
    panel.addEventListener("focusout", () => queueMicrotask(layout))
    window.addEventListener("resize", layout, { signal })
    return {
      add(message: Message) {
        active.set(message.id, card(message))
        flush()
      },
      dismiss(id: symbol) {
        active.get(id)?.dismiss()
      },
      settle(update: Message) {
        const card = active.get(update.id)
        if (card) {
          card.render(update)
          layout()
        }
      },
      destroy() {
        resize.disconnect()
        active.forEach((card) => card.pause())
        active.clear()
        panel.remove()
      },
    }
  }
  document.addEventListener(
    "pureui:notify",
    (event) => {
      const message = (event as CustomEvent<Message>).detail
      const position =
        message.position ?? host.dataset.defaultPosition ?? "top-center"
      const key = matchMedia("(max-width: 600px)").matches
        ? position.startsWith("bottom")
          ? "bottom-center"
          : "top-center"
        : position === "top" || position === "bottom"
          ? position + "-center"
          : position
      if (!stacks.has(key)) stacks.set(key, stack(key))
      stacks.get(key)!.add(message)
    },
    { signal }
  )
  document.addEventListener(
    "pureui:dismiss",
    (event) =>
      stacks.forEach((group) =>
        group.dismiss((event as CustomEvent<symbol>).detail)
      ),
    { signal }
  )
  document.addEventListener(
    "pureui:settle",
    (event) =>
      stacks.forEach((group) =>
        group.settle((event as CustomEvent<Message>).detail)
      ),
    { signal }
  )
  return () => {
    events.abort()
    stacks.forEach((group) => group.destroy())
  }
}
</script>
<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from "vue"
const props = withDefaults(
  defineProps<{ position?: Position; limit?: number }>(),
  { position: "top-center", limit: 3 }
)
const host = ref<HTMLDivElement>()
let dispose: (() => void) | undefined
function connect() {
  dispose?.()
  dispose = mount(host.value!, props.limit)
}
onMounted(connect)
watch(() => props.limit, connect)
onUnmounted(() => dispose?.())
</script>
<template>
  <div class="ui-sonner" data-slot="sonner">
    <slot />
    <div ref="host" :data-default-position="position" />
  </div>
</template>
<style>
.ui-sonner {
  color: var(--foreground, light-dark(#0a0a0a, #fafafa));
  font-size: 14px;
  max-width: 100%;
}
.ui-sonner [popover] {
  --edge: 24px;
  --direction: 1;
  position: fixed;
  inset: var(--edge) 0 auto;
  margin: 0 auto;
  width: min(356px, 100% - 2 * var(--edge));
  background: none;
  overflow: visible;
  border: none;
  color: inherit;
  padding: 0;
  max-height: calc(100dvh - 2 * var(--edge));
  height: var(--stack-height);
  font:
    400 13px/1.5 ui-sans-serif,
    system-ui,
    sans-serif;
}
.ui-sonner [data-position^="bottom"] {
  --direction: -1;
  top: auto;
  bottom: var(--edge);
}
.ui-sonner [data-position$="left"] {
  left: var(--edge);
  right: auto;
}
.ui-sonner [data-position$="right"] {
  right: var(--edge);
  left: auto;
}
@media (max-width: 600px) {
  .ui-sonner [popover] {
    --edge: 16px;
    width: calc(100% - 32px);
  }
}
.ui-sonner [data-notice] {
  --translate: calc(var(--direction) * var(--offset));
  --scale: 1;
  position: absolute;
  inset: 0 0 auto;
  box-sizing: border-box;
  background: var(--popover, var(--background, light-dark(white, #0a0a0a)));
  color: var(
    --popover-foreground,
    var(--foreground, light-dark(#0a0a0a, #fafafa))
  );
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  box-shadow: 0 4px 12px #0000001a;
  border-radius: var(--radius, 0.625rem);
  height: var(--height);
  transform: translateY(var(--translate)) scale(var(--scale));
  overflow-wrap: anywhere;
  touch-action: pan-x;
}
.ui-sonner [data-position^="bottom"] [data-notice] {
  top: auto;
  bottom: 0;
}
.ui-sonner [data-content] {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 16px;
  font-weight: 500;
}
.ui-sonner [data-content] > div {
  min-width: 0;
}
.ui-sonner [data-notice] p {
  font:
    400 13px/1.4 ui-sans-serif,
    system-ui,
    sans-serif;
  margin: 2px 0 0;
  color: color-mix(in srgb, currentColor 75%, transparent);
}
.ui-sonner [data-notice] button {
  border: none;
  font:
    500 12px/1.5 ui-sans-serif,
    system-ui,
    sans-serif;
  cursor: pointer;
  color: var(--primary-foreground, light-dark(white, #171717));
  background: var(--primary, light-dark(black, #e5e5e5));
  margin-inline-start: auto;
  border-radius: 4px;
  padding: 0 8px;
  height: 24px;
  flex-shrink: 0;
}
.ui-sonner [data-notice] [aria-label] {
  position: absolute;
  inset-inline-start: -6px;
  top: -6px;
  border-radius: 50%;
  width: 21px;
  height: 21px;
  padding: 0;
  color: var(--foreground, light-dark(#0a0a0a, #fafafa));
  background: var(--background, light-dark(white, #0a0a0a));
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  opacity: 0;
}
.ui-sonner [data-notice] [aria-label]:focus-visible {
  opacity: 1;
}

.ui-sonner [data-type] [data-content] {
  padding-inline-start: 12px;
  gap: 12px;
}
.ui-sonner [data-notice] svg {
  display: block;
  flex: none;
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.ui-sonner [data-notice] [aria-label] svg {
  width: 13px;
  height: 13px;
  margin: auto;
}
.ui-sonner [popover]:not([data-expanded]) [data-notice] {
  --translate: calc(var(--direction) * var(--index) * 14px);
  --scale: calc(1 - var(--index) * 0.05);
  height: var(--front-height);
}
.ui-sonner [popover]:not([data-expanded]) [data-behind] [data-content] {
  opacity: 0;
  pointer-events: none;
}
.ui-sonner [data-leaving] {
  opacity: 0;
  pointer-events: none;
  translate: 0 calc(var(--direction) * -22px);
}
.ui-sonner [data-scroll] {
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
}
@media (prefers-reduced-motion: no-preference) {
  .ui-sonner [data-notice] {
    transition:
      transform 0.4s,
      opacity 0.4s,
      height 0.4s,
      translate 0.4s,
      box-shadow 0.2s;
  }
  .ui-sonner [data-content] {
    transition: opacity 0.4s;
  }
  @starting-style {
    .ui-sonner [data-notice] {
      opacity: 0;
      translate: 0 calc(var(--direction) * (-100% - var(--edge)));
    }
  }
  .ui-sonner [data-type="loading"] [data-content] > svg {
    animation: ui-sonner-spin 0.8s linear infinite;
  }
  @keyframes ui-sonner-spin {
    to {
      transform: rotate(360deg);
    }
  }
}
</style>
