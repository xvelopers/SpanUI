<script setup lang="ts">
import { computed, ref } from "vue"
import type { Mark, Options, Point } from "./editor"
import Dialog from "./spanui/components/dialog.vue"
import Input from "./spanui/components/input.vue"
import Button from "./spanui/components/button.vue"

const props = defineProps<{
  page: number
  marks: Mark[]
  tool: string
  options: Options
  width: number
  ratio: number
}>()
const emit = defineEmits<{ change: [marks: Mark[]] }>()
const layer = ref<SVGSVGElement>()
const pending = ref<Mark>()
const editing = ref(false)
const original = ref<Mark>()
const visible = computed(() =>
  props.marks
    .filter((m) => m.page === props.page && m !== original.value)
    .concat(pending.value ? [pending.value] : [])
)
let start: Point
function point(event: PointerEvent) {
  const rect = layer.value!.getBoundingClientRect()
  return {
    x: ((event.clientX - rect.x) * props.width) / rect.width,
    y: ((event.clientY - rect.y) * props.width) / rect.width,
  }
}
function down(e: PointerEvent) {
  if (e.button !== 0 || !e.isPrimary || editing.value) return
  const kind = props.tool
  const target = (e.target as Element).closest<SVGGElement>("[data-mark]")
  const hit = target ? visible.value[Number(target.dataset.mark)] : undefined
  if (kind === "Eraser") {
    if (hit)
      emit(
        "change",
        props.marks.filter((m) => m !== hit)
      )
    return
  }
  if (kind === "Move / select" && !hit) return
  if (kind === "Image" && !props.options.image) return
  start = point(e)
  layer.value!.setPointerCapture(e.pointerId)
  if (hit && kind === "Move / select") {
    original.value = hit
    pending.value = { ...hit }
    return
  }
  pending.value = {
    kind,
    page: props.page,
    points: [start, start],
    style: {
      ...props.options,
      image: kind === "Image" ? props.options.image : "",
    },
    text: kind.endsWith(" stamp") ? kind.slice(0, -6) : "",
  }
}
function drag(e: PointerEvent) {
  const mark = pending.value
  if (!mark || !layer.value?.hasPointerCapture(e.pointerId)) return
  const end = point(e)
  if (original.value)
    mark.points = original.value.points.map((p) => ({
      x: p.x + end.x - start.x,
      y: p.y + end.y - start.y,
    }))
  else if (
    ["Draw freehand", "Polygon", "Polyline", "Area", "Perimeter"].includes(
      mark.kind
    )
  )
    mark.points.push(end)
  else mark.points[1] = end
}
function finish(e: PointerEvent) {
  if (!layer.value?.hasPointerCapture(e.pointerId) || !pending.value) return
  if (
    !original.value &&
    [
      "Add text",
      "Comment",
      "Callout",
      "Signature",
      "Form builder",
      "Link",
    ].includes(pending.value.kind)
  ) {
    editing.value = true
    return
  }
  save()
}
function save() {
  const m = pending.value
  if (!m) return
  emit(
    "change",
    original.value
      ? props.marks.map((item) => (item === original.value ? m : item))
      : [...props.marks, m]
  )
  reset()
}
function reset() {
  pending.value = original.value = undefined
  editing.value = false
}
function geometry(mark: Mark) {
  const { points, kind, style: s } = mark
  const a = points[0],
    b = points[points.length - 1]
  const x = Math.min(a.x, b.x),
    y = Math.min(a.y, b.y),
    w = Math.abs(b.x - a.x),
    h = Math.abs(b.y - a.y)
  const path = points.map((p) => p.x + "," + p.y).join(" ")
  const size = Math.max(16, w, h)
  const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
  const isText = kind === "Add text"
  const color =
    kind === "Highlight" ? s.highlight : isText ? s.textColor : s.ink
  const area = kind === "Area"
  let value = 0
  if (area || kind === "Perimeter" || kind === "Distance") {
    for (let i = 0; i < points.length; i++) {
      const p = points[i],
        q = points[(i + 1) % points.length]
      if (area) value += (p.x * q.y - q.x * p.y) / 2
      else if (i + 1 < points.length) value += Math.hypot(q.x - p.x, q.y - p.y)
    }
  }
  const measurement =
    (Math.abs(value) * s.scale ** (area ? 2 : 1)).toFixed(1) +
    " " +
    s.unit +
    (area ? "²" : "")
  return { a, b, x, y, w, h, path, size, angle, color, measurement }
}
const shapes = computed(() =>
  visible.value.map((m) => ({ ...m, ...geometry(m) }))
)
</script>
<template>
  <svg
    ref="layer"
    class="marks"
    :class="{
      active: !['Read', 'Pan', 'Edit text', 'Move / select'].includes(tool),
      move: tool === 'Move / select',
    }"
    :viewBox="'0 0 ' + width + ' ' + width / ratio"
    preserveAspectRatio="none"
    @pointerdown="down"
    @pointermove="drag"
    @pointerup="finish"
    @pointercancel="reset"
  >
    <g
      v-for="(m, i) in shapes"
      :key="i"
      :data-mark="i"
      :stroke="m.color"
      :stroke-width="m.style.width"
      stroke-linecap="round"
      stroke-linejoin="round"
      :fill="m.style.filled ? m.style.fill : 'none'"
    >
      <ellipse
        v-if="m.kind === 'Ellipse'"
        :cx="m.x + m.w / 2"
        :cy="m.y + m.h / 2"
        :rx="m.w / 2"
        :ry="m.h / 2"
      />
      <path
        v-else-if="m.kind === 'Cloud'"
        :transform="
          'translate(' +
          m.x +
          ' ' +
          m.y +
          ') scale(' +
          m.w / 100 +
          ' ' +
          m.h / 60 +
          ')'
        "
        vector-effect="non-scaling-stroke"
        d="M20 53C-6 55 -5 22 15 21C10 1 36 -4 46 8C53 -4 84 -3 82 18C106 14 107 52 83 51C80 64 59 60 51 53C43 63 23 62 20 53Z"
      />
      <rect
        v-else-if="['Whiteout', 'Redact', 'Highlight'].includes(m.kind)"
        :x="m.x"
        :y="m.kind === 'Highlight' && m.style.mode === 'Text' ? m.a.y - 8 : m.y"
        :width="m.w"
        :height="m.kind === 'Highlight' && m.style.mode === 'Text' ? 16 : m.h"
        stroke="none"
        :fill="
          m.kind === 'Whiteout'
            ? 'white'
            : m.kind === 'Redact'
              ? 'black'
              : m.color
        "
        :opacity="m.kind === 'Highlight' ? 0.55 : 1"
      />
      <rect
        v-else-if="m.kind === 'Rectangle'"
        :x="m.x"
        :y="m.y"
        :width="m.w"
        :height="m.h"
      />
      <g
        v-else-if="m.kind === 'Check / cross'"
        :transform="
          'translate(' + m.x + ' ' + m.y + ') scale(' + m.size / 20 + ')'
        "
        stroke-width="2.5"
        fill="none"
      >
        <path
          :d="
            m.style.check === 'Check'
              ? 'M1 10 L7 17 L19 2'
              : 'M2 2 L18 18 M18 2 L2 18'
          "
        />
      </g>
      <image
        v-else-if="m.kind === 'Image'"
        :href="m.style.image"
        :x="m.x"
        :y="m.y"
        :width="m.w || 110"
        :height="m.h || 90"
      />
      <g
        v-else-if="m.text"
        stroke="none"
        :fill="m.color"
        :font-size="m.style.size"
      >
        <rect
          v-if="m.kind === 'Form builder' || m.kind === 'Link'"
          :x="m.x"
          :y="m.y - 14"
          :width="m.w || 140"
          :height="m.h || 21"
          fill="var(--field)"
          stroke="#6487a9"
        />
        <rect
          v-if="['Comment', 'Callout'].includes(m.kind)"
          :x="m.x - 4"
          :y="m.y - 16"
          width="160"
          height="22"
          fill="#ffef99"
          rx="3"
        />
        <text
          :x="m.x"
          :y="m.y"
          :font-family="m.kind === 'Signature' ? 'cursive' : m.style.font"
          :font-weight="
            m.style.bold || m.kind.endsWith(' stamp') ? 'bold' : 'normal'
          "
          :font-style="m.style.italic ? 'italic' : 'normal'"
          :text-decoration="
            m.style.underline
              ? 'underline'
              : m.style.strike
                ? 'line-through'
                : undefined
          "
          :text-anchor="
            m.style.align === 'left'
              ? 'start'
              : m.style.align === 'center'
                ? 'middle'
                : 'end'
          "
        >
          {{ m.text }}
        </text>
      </g>
      <g
        v-else-if="
          [
            'Underline text',
            'Strike through text',
            'Squiggly underline',
          ].includes(m.kind)
        "
        fill="none"
      >
        <path
          v-if="m.kind === 'Squiggly underline'"
          :d="
            'M' +
            m.x +
            ' ' +
            m.a.y +
            ' ' +
            'l2 -2 2 2 '.repeat(Math.ceil(m.w / 4))
          "
        />
        <line v-else :x1="m.x" :x2="m.x + m.w" :y1="m.a.y" :y2="m.a.y" />
      </g>
      <g v-else>
        <polygon v-if="['Area', 'Polygon'].includes(m.kind)" :points="m.path" />
        <polyline v-else fill="none" :points="m.path" />
        <path
          v-if="m.kind === 'Arrow'"
          :transform="
            'translate(' + m.b.x + ' ' + m.b.y + ') rotate(' + m.angle + ')'
          "
          d="M-9 -5 L0 0 L-9 5"
          fill="none"
        />
        <text
          v-if="['Distance', 'Perimeter', 'Area'].includes(m.kind)"
          :x="m.x"
          :y="m.y - 4"
          :fill="m.color"
          stroke="none"
          font-size="12"
        >
          {{ m.measurement }}
        </text>
      </g>
    </g>
  </svg>
  <Dialog
    v-if="editing && pending"
    v-model:open="editing"
    :title="pending.kind"
    @close="reset"
  >
    <form @submit.prevent="save">
      <Input
        autofocus
        required
        aria-label="Annotation text"
        v-model="pending.text"
        :placeholder="pending.kind === 'Link' ? 'https://…' : 'Enter text'"
      />
      <Button type="submit">Place on page</Button>
    </form></Dialog
  >
</template>
<style scoped>
.marks {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  user-select: none;
  touch-action: none;
}
.marks.active {
  pointer-events: all;
  cursor: crosshair;
}
.marks.move [data-mark] {
  pointer-events: visiblePainted;
  cursor: move;
}
</style>
