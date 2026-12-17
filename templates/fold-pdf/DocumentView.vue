<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from "vue"
import {
  Printer,
  Save,
  Columns2,
  FileText,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  ZoomIn,
  ZoomOut,
  MoveHorizontal,
  PencilRuler,
  Undo2,
  Redo2,
  Download,
  Settings,
} from "@lucide/vue"
import Button from "./spanui/components/button.vue"
import Badge from "./spanui/components/badge.vue"
import ToolOptions from "./ToolOptions.vue"
import PaperMarks from "./PaperMarks.vue"
import EditorTools from "./EditorTools.vue"
import { basic, editorTools, newStyle, type Mark } from "./editor"
import type { Draft } from "./data"

const props = defineProps<{ file?: File; draft?: Draft }>()
const emit = defineEmits<{ home: []; settings: []; edit: [] }>()
const showTools = defineModel<boolean>("tools", { default: false })
const url = ref("")
watch(
  () => props.file,
  (file, _, cleanup) => {
    if (!file) return
    const src = URL.createObjectURL(
      new Blob([file], { type: "application/pdf" })
    )
    url.value = src
    cleanup(() => URL.revokeObjectURL(src))
  },
  { immediate: true }
)
const stack = ref<HTMLElement>()
const zoom = ref(100)
const page = ref(1)
const split = ref(false)
const active = ref("Move / select")
const selected = computed(
  () => editorTools.find((t) => t.name === active.value)!
)
const options = ref(newStyle())
const narrow = matchMedia("(max-width: 999px)")
function select(name: string) {
  active.value = name
  if (name === "Check / cross") options.value.ink = "#16a34a"
  if (name === "Edit text" && props.draft) {
    const s = (props.draft.textStyle ??= { ...options.value, image: "" })
    options.value = s
  } else if (props.draft?.textStyle === options.value)
    options.value = { ...options.value }
  if (narrow.matches) showTools.value = false
}
const textStyle = computed(() => {
  const s = props.draft?.textStyle
  if (!s) return {}
  return {
    fontFamily: s.font,
    fontSize: (100 * s.size) / (props.draft?.width || 612) + "cqw",
    fontWeight: s.bold ? "bold" : "normal",
    fontStyle: s.italic ? "italic" : "normal",
    textAlign: s.align as "left" | "center" | "right",
    color: s.textColor,
    textDecoration: [
      s.underline ? "underline" : "",
      s.strike ? "line-through" : "",
    ].join(" "),
  }
})
function focusText(e: FocusEvent) {
  if (active.value !== "Edit text") return
  const target = e.target as HTMLTextAreaElement
  if (options.value.scope === "Block") target.select()
}
function scopeText(e: MouseEvent) {
  if (active.value !== "Edit text") return
  const target = e.target as HTMLTextAreaElement
  if (options.value.scope === "Block") {
    target.select()
    return
  }
  const delimiter = options.value.scope === "Line" ? "\n" : "\n\n"
  const at = target.selectionStart
  const end = target.value.indexOf(delimiter, at)
  const start = target.value.slice(0, at).lastIndexOf(delimiter)
  target.setSelectionRange(
    start === -1 ? 0 : start + delimiter.length,
    end === -1 ? target.value.length : end
  )
}
type Snapshot = { marks: Mark[]; pages: string[] }
const history =
  props.draft && !props.file
    ? (props.draft.history ??= { past: [], future: [] })
    : { past: [], future: [] }
const past = ref<Snapshot[]>(history.past),
  future = ref<Snapshot[]>(history.future)
function snapshot(): Snapshot {
  return {
    marks: props.draft?.marks ?? [],
    pages: props.draft?.pages.slice() ?? [],
  }
}
function remember() {
  past.value.push(snapshot())
  if (past.value.length > 60) past.value.shift()
  future.value.length = 0
}
function update(marks: Mark[]) {
  remember()
  props.draft!.marks = marks
}
function restore(redo = false) {
  const from = redo ? future : past,
    to = redo ? past : future
  const state = from.value.pop()
  if (!state || !props.draft) return
  to.value.push(snapshot())
  Object.assign(props.draft, state)
}
function shortcut(e: KeyboardEvent) {
  if (
    props.file ||
    e.defaultPrevented ||
    e.isComposing ||
    e.altKey ||
    document.querySelector("dialog[open]")
  )
    return
  if (e.key === "Escape") {
    showTools.value = false
    select("Move / select")
    return
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
    e.preventDefault()
    print()
    return
  }
  if (
    (e.target as HTMLElement)?.closest(
      "input,textarea,select,[contenteditable]"
    )
  )
    return
  if (e.metaKey || e.ctrlKey) {
    if (e.key.toLowerCase() === "z") {
      e.preventDefault()
      restore(e.shiftKey)
    }
    return
  }
  const item = editorTools.find((t) => t.key === e.key.toUpperCase())
  if (item) {
    e.preventDefault()
    select(item.name)
  }
}
onMounted(() => window.addEventListener("keydown", shortcut))
onUnmounted(() => window.removeEventListener("keydown", shortcut))
function jump(n: number) {
  page.value = Math.max(1, Math.min(n, props.draft!.pages.length))
  const el = stack.value?.children[page.value - 1] as HTMLElement
  if (el) stack.value!.scrollTop = el.offsetTop - 24
}
function track() {
  const el = stack.value!
  const at = el.scrollTop + el.clientHeight / 2
  page.value =
    Array.from(el.children).filter(
      (item) => (item as HTMLElement).offsetTop < at
    ).length || 1
}
function changeZoom(n: number) {
  zoom.value = n
  nextTick(() => jump(page.value))
}
function print() {
  window.print()
}
function pan(e: PointerEvent) {
  if (active.value !== "Pan" || e.button !== 0) return
  const el = stack.value!
  el.setPointerCapture(e.pointerId)
  const left = el.scrollLeft + e.clientX,
    top = el.scrollTop + e.clientY
  function drag(move: PointerEvent) {
    el.scrollLeft = left - move.clientX
    el.scrollTop = top - move.clientY
  }
  el.addEventListener("pointermove", drag)
  el.addEventListener(
    "lostpointercapture",
    () => el.removeEventListener("pointermove", drag),
    { once: true }
  )
}
</script>
<template>
  <div v-if="file" class="viewer">
    <div class="row">
      <a class="row" :href="url" :download="file.name"
        ><Download />Download original</a
      >
      <Button variant="outline" size="sm" @click="emit('edit')"
        ><PencilRuler />Open draft editor</Button
      >
    </div>
    <small class="readonly"
      >Read-only preview. The editor uses a separate draft.</small
    >
    <iframe :src="url" title="Local PDF preview" />
  </div>
  <div v-else-if="draft" class="editor">
    <div v-if="showTools" class="veil" @click="showTools = false"></div>
    <EditorTools
      v-if="showTools"
      :active="active"
      @select="select"
      @close="showTools = false"
    />
    <div class="desk">
      <div class="row title">
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Back to start"
          @click="emit('home')"
          ><ArrowLeft
        /></Button>
        <FileText /><strong class="truncate">{{ draft.name }}.pdf</strong>
        <Badge variant="secondary"
          >{{ draft.pages.length }}
          {{ draft.pages.length === 1 ? "page" : "pages" }}</Badge
        >
        <span class="space" />
        <Button
          size="icon-sm"
          variant="ghost"
          :aria-pressed="split"
          aria-label="Split editor"
          title="Split editor"
          @click="split = !split"
          ><Columns2
        /></Button>
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Print"
          title="Print"
          @click="print"
          ><Printer
        /></Button>
        <Button size="sm" title="Save as PDF in the print dialog" @click="print"
          ><Save />Save</Button
        >
      </div>
      <div class="row bar" role="toolbar" aria-label="Editor toolbar">
        <Button
          v-for="item in basic"
          :key="item.name"
          :variant="active === item.name ? 'default' : 'ghost'"
          size="icon"
          :title="item.name"
          :aria-label="item.name"
          :aria-pressed="active === item.name"
          @click="select(item.name)"
          ><component :is="item.icon"
        /></Button>
        <i />
        <Button
          class="tool-trigger"
          :variant="basic.includes(selected) ? 'ghost' : 'default'"
          :aria-expanded="showTools"
          aria-label="Editor tools"
          @click="showTools = !showTools"
        >
          <component
            :is="basic.includes(selected) ? PencilRuler : selected.icon"
          /><span class="truncate">{{
            basic.includes(selected) ? "Editor tools" : active
          }}</span
          ><ChevronRight />
        </Button>
        <span class="space" />
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Editor settings"
          title="Settings"
          @click="emit('settings')"
          ><Settings
        /></Button>
        <i />
        <Button
          variant="ghost"
          size="icon"
          aria-label="Undo"
          title="Undo"
          :disabled="!past.length"
          @click="restore()"
          ><Undo2
        /></Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Redo"
          title="Redo"
          :disabled="!future.length"
          @click="restore(true)"
          ><Redo2
        /></Button>
      </div>
      <ToolOptions :tool="active" :style-options="options" />
      <div class="sheets">
        <div
          class="paper-stack"
          ref="stack"
          :class="{ pan: active === 'Pan' }"
          @pointerdown="pan"
          @scroll.passive="track"
        >
          <div
            v-for="(_, i) in draft.pages"
            :key="i"
            class="paper"
            :style="{ aspectRatio: draft.ratio, width: zoom + '%' }"
          >
            <textarea
              v-model="draft.pages[i]"
              @beforeinput="remember"
              :aria-label="'Page ' + (i + 1)"
              :style="textStyle"
              :readonly="active === 'Read'"
              @focus="focusText"
              @click="scopeText"
              :placeholder="
                ['Edit text', 'Move / select'].includes(active)
                  ? 'Start typing…'
                  : ''
              "
            />
            <div class="printed" :style="textStyle">{{ draft.pages[i] }}</div>
            <PaperMarks
              :page="i"
              :tool="active"
              :width="draft.width || 612"
              :ratio="draft.ratio"
              :marks="draft.marks || []"
              :options="options"
              @change="update"
            />
          </div>
        </div>
        <div
          v-if="split"
          class="paper-stack preview"
          aria-label="Document preview"
        >
          <div
            v-for="(text, i) in draft.pages"
            :key="i"
            class="paper"
            :style="{ aspectRatio: draft.ratio }"
          >
            <div class="printed" :style="textStyle">{{ text }}</div>
            <PaperMarks
              :page="i"
              tool="Read"
              :width="draft.width || 612"
              :ratio="draft.ratio"
              :marks="draft.marks || []"
              :options="options"
            />
          </div>
        </div>
        <div class="row zoom">
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="Previous page"
            :disabled="page === 1"
            @click="jump(page - 1)"
            ><ChevronLeft
          /></Button>
          <input
            type="number"
            aria-label="Page number"
            :min="1"
            :max="draft.pages.length"
            :value="page"
            @change="jump(Number(($event.target as HTMLInputElement).value))"
          />
          / {{ draft.pages.length }}
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="Next page"
            :disabled="page === draft.pages.length"
            @click="jump(page + 1)"
            ><ChevronRight
          /></Button>
          <i />
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="Zoom out"
            :disabled="zoom <= 50"
            @click="changeZoom(zoom - 10)"
            ><ZoomOut
          /></Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Reset zoom"
            @click="changeZoom(100)"
            ><MoveHorizontal v-if="zoom === 100" /><template v-else
              >{{ zoom }}%</template
            ></Button
          >
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="Zoom in"
            :disabled="zoom >= 200"
            @click="changeZoom(zoom + 10)"
            ><ZoomIn
          /></Button>
        </div>
      </div>
    </div>
  </div>
</template>
<style scoped>
.viewer,
.desk,
.editor {
  display: flex;
  height: 100%;
  min-width: 0;
}
.viewer,
.desk {
  flex: 1;
  flex-direction: column;
}
.viewer > .row {
  justify-content: center;
  flex-wrap: wrap;
  padding: 6px;
}
.viewer a {
  color: inherit;
}
.readonly {
  text-align: center;
  margin: 0 12px 8px;
}
iframe {
  flex: 1;
  border: none;
}
.editor {
  position: relative;
  background: var(--chrome);
}
.desk {
  background: var(--background);
  border-radius: 10px 0 0;
  overflow: hidden;
  container-type: inline-size;
}
.title,
.bar {
  height: 44px;
  gap: 4px;
  padding: 0 10px;
  border-bottom: var(--line);
  flex: none;
}
.title {
  gap: 7px;
}
.title .ui-badge {
  font-size: 11px;
  font-weight: 400;
  border-radius: 20px;
}
.space {
  flex: 1;
}
.bar .ui-button[data-variant="ghost"],
.zoom button {
  --btn-fg: var(--soft);
}
i {
  height: 20px;
  border-left: var(--line);
  margin-inline: 4px;
}
.tool-trigger {
  font-size: 12px;
  min-width: 0;
  flex-shrink: 1;
}
.tool-trigger svg:last-child {
  --btn-icon: 12px;
  opacity: 0.65;
}
.sheets {
  display: flex;
  position: relative;
  min-height: 0;
  flex: 1;
}
.paper-stack {
  position: relative;
  flex: 1;
  overflow: auto;
  background: var(--desk);
  padding: 24px 32px 68px;
  scrollbar-width: thin;
}
.preview {
  border-left: var(--line);
}
.pan {
  touch-action: none;
  cursor: grab;
}
.pan:active {
  cursor: grabbing;
}
.pan .paper {
  pointer-events: none;
}
.paper {
  position: relative;
  margin: 0 auto 24px;
  background: white;
  box-shadow: 0 3px 20px #0001;
  border: var(--line);
  container-type: inline-size;
  overflow: hidden;
}
textarea,
.printed {
  display: block;
  color: #171717;
  border: none;
  resize: none;
  width: 100%;
  height: 100%;
  background: none;
  padding: 8%;
  font:
    2.4cqw/1.5 Georgia,
    serif;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color-scheme: light;
}
textarea:focus {
  outline: 2px solid var(--ring);
  outline-offset: -2px;
}
textarea:read-only {
  outline: none;
}
.printed {
  display: none;
}
.preview .printed {
  display: block;
}
.zoom {
  position: absolute;
  bottom: 18px;
  left: 50%;
  transform: translateX(-50%);
  padding: 4px 8px;
  gap: 4px;
  box-shadow:
    var(--shadow),
    0 6px 26px #0001;
  background: var(--background);
  border: var(--line);
  border-radius: 32px;
  font-size: 12px;
  color: var(--soft);
  white-space: nowrap;
  max-width: 100%;
  overflow: auto;
}
.zoom i {
  height: 14px;
}
.zoom input {
  width: 26px;
  font: inherit;
  text-align: center;
  border: 0;
  background: transparent;
  color: var(--foreground);
  appearance: textfield;
}
.zoom input::-webkit-inner-spin-button {
  appearance: none;
}
@media (max-width: 999px) {
  .toolbox {
    position: absolute;
    inset: 0 auto 0 0;
    z-index: 3;
    box-shadow: 0 10px 32px #0002;
  }
  .veil {
    position: absolute;
    inset: 0;
    background: #0004;
    z-index: 2;
  }
}
@container (max-width:500px) {
  .paper-stack {
    padding-inline: 12px;
  }
  .title .ui-badge,
  .title > svg,
  .bar i,
  .tool-trigger svg:last-child {
    display: none;
  }
  .bar,
  .title {
    gap: 2px;
    padding: 0 5px;
  }
  .bar button {
    --btn-height: 28px;
  }
  .tool-trigger {
    padding-inline: 6px;
  }
}
@media print {
  .title,
  .bar,
  .zoom,
  .toolbox,
  .veil,
  .preview,
  .desk :deep(.options),
  textarea {
    display: none;
  }
  .editor,
  .desk,
  .sheets,
  .paper-stack:not(.preview) {
    display: block;
    height: auto;
    overflow: visible;
    padding: 0;
    background: white;
  }
  .paper {
    width: 100% !important;
    border: 0;
    box-shadow: none;
    break-after: page;
    margin: 0;
  }
  .printed {
    display: block;
  }
}
</style>
