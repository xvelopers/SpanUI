<script setup lang="ts">
import { computed, ref } from "vue"
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Baseline,
  Check,
  X,
  Plus,
  Ruler,
  Slash,
} from "@lucide/vue"
import Button from "./spanui/components/button.vue"
import NativeSelect from "./spanui/components/native-select.vue"
import Dialog from "./spanui/components/dialog.vue"
import OptionStrip from "./OptionStrip.vue"
import { groups, inks, highlights, type Options } from "./editor"
const props = defineProps<{ tool: string; styleOptions: Options }>()
const s = computed(() => props.styleOptions)
const group = computed(
  () => groups.find((g) => g.items.some((t) => t.name === props.tool))?.name
)
const formats = [
  { key: "bold", icon: Bold },
  { key: "italic", icon: Italic },
  { key: "underline", icon: Underline },
  { key: "strike", icon: Strikethrough },
] as const
const alignment = [
  { id: "left", icon: AlignLeft },
  { id: "center", icon: AlignCenter },
  { id: "right", icon: AlignRight },
]
const calibrate = ref(false)
const hints: Record<string, string> = {
  Comment: "Click the page to add a note.",
  Link: "Drag a box and enter the link address.",
  Whiteout: "Drag to cover an area in white.",
  Eraser: "Click a mark to remove it.",
  Redact: "Visual preview only. Covered text remains in the document.",
  "Form builder": "Click to add a sample field.",
  Signature: "Click to place a typed signature.",
}
function loadImage(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file || !["image/png", "image/jpeg"].includes(file.type)) return
  const reader = new FileReader()
  reader.onload = () => (s.value.image = String(reader.result))
  reader.readAsDataURL(file)
}
</script>
<template>
  <div
    v-if="group !== 'Basic'"
    class="row options"
    role="group"
    :aria-label="tool + ' options'"
  >
    <template v-if="group === 'Text'">
      <OptionStrip
        v-if="tool === 'Edit text'"
        name="Selection scope"
        v-model="s.scope"
        :items="['Line', 'Paragraph', 'Block']"
      />
      <NativeSelect aria-label="Font" v-model="s.font"
        ><option
          v-for="font in [
            'Helvetica',
            'Georgia',
            'Times New Roman',
            'Courier New',
            'Verdana',
          ]"
          :key="font"
        >
          {{ font }}
        </option></NativeSelect
      >
      <NativeSelect aria-label="Font size" v-model="s.size"
        ><option
          v-for="size in [
            8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64, 72,
          ]"
          :key="size"
          :value="size"
        >
          {{ size }} pt
        </option></NativeSelect
      >
      <i />
      <Button
        v-for="fmt in formats"
        :key="fmt.key"
        size="icon"
        variant="ghost"
        :aria-label="fmt.key"
        :aria-pressed="s[fmt.key]"
        @click="s[fmt.key] = !s[fmt.key]"
        ><component :is="fmt.icon"
      /></Button>
      <i />
      <Button
        v-for="a in alignment"
        :key="a.id"
        size="icon"
        variant="ghost"
        :aria-label="'Align ' + a.id"
        :aria-pressed="s.align === a.id"
        @click="s.align = a.id"
        ><component :is="a.icon"
      /></Button>
      <i /><Baseline /><input
        type="color"
        aria-label="Text color"
        v-model="s.textColor"
      />
    </template>
    <template v-else-if="tool === 'Check / cross'">
      <Button
        v-for="item in ['Check', 'Cross']"
        :key="item"
        size="icon"
        variant="ghost"
        :aria-pressed="s.check === item"
        :aria-label="item"
        @click="s.check = item"
        ><component :is="item === 'Check' ? Check : X"
      /></Button>
      <i /><input type="color" aria-label="Mark color" v-model="s.ink" />Click
      to place or drag to size
    </template>
    <template v-else-if="hints[tool]"
      ><span :class="{ warning: tool === 'Redact' }">{{
        hints[tool]
      }}</span></template
    >
    <template v-else-if="group === 'Markup'">
      <OptionStrip
        v-if="tool === 'Highlight'"
        name="Highlight mode"
        v-model="s.mode"
        :items="['Text', 'Area']"
      />
      <span v-else-if="tool !== 'Draw freehand'">Drag across text</span>
      <button
        v-for="color in tool === 'Highlight' ? highlights : inks"
        :key="color"
        class="swatch"
        :aria-label="'Color ' + color"
        :aria-pressed="(tool === 'Highlight' ? s.highlight : s.ink) === color"
        :style="{ background: color }"
        @click="tool === 'Highlight' ? (s.highlight = color) : (s.ink = color)"
      />
      <label class="custom"
        ><Plus /><input
          type="color"
          aria-label="Custom color"
          v-model="s[tool === 'Highlight' ? 'highlight' : 'ink']"
      /></label>
      <div v-if="tool === 'Draw freehand'" class="row weights">
        <Button
          v-for="w in [1, 2, 4, 8, 12]"
          :key="w"
          size="icon-sm"
          variant="ghost"
          :aria-pressed="s.width === w"
          :aria-label="w + ' px stroke'"
          @click="s.width = w"
          ><span :style="{ width: w + 2 + 'px', height: w + 2 + 'px' }"
        /></Button>
      </div>
    </template>
    <template v-else-if="group === 'Shapes' || group === 'Measure'">
      <input type="color" aria-label="Stroke color" v-model="s.ink" />
      <Button
        v-if="group === 'Measure'"
        size="sm"
        variant="outline"
        @click="calibrate = true"
        ><Ruler />Calibrate</Button
      >
      <span v-if="group === 'Measure'"
        >{{ s.scale }} {{ s.unit }} per point · Drag to measure</span
      >
      <NativeSelect v-model="s.width" aria-label="Stroke width"
        ><option v-for="w in [1, 2, 3, 4, 6, 8, 12]" :value="w" :key="w">
          {{ w }}px
        </option></NativeSelect
      >
      <template
        v-if="['Rectangle', 'Ellipse', 'Polygon', 'Cloud'].includes(tool)"
      >
        <Button
          variant="ghost"
          size="sm"
          :aria-pressed="s.filled"
          @click="s.filled = !s.filled"
          >Fill <Slash v-if="!s.filled"
        /></Button>
        <input
          v-if="s.filled"
          type="color"
          aria-label="Fill color"
          v-model="s.fill"
        />
      </template>
      <Dialog v-model:open="calibrate" title="Measurement scale">
        <label
          >Units per point<input
            type="number"
            min="0.001"
            step="any"
            :value="s.scale"
            @change="
              s.scale = Math.max(
                0.001,
                Number(($event.target as HTMLInputElement).value) || 1
              )
            "
        /></label>
        <NativeSelect aria-label="Units" v-model="s.unit"
          ><option v-for="u in ['pt', 'mm', 'cm', 'in', 'ft']" :key="u">
            {{ u }}
          </option></NativeSelect
        >
        <Button @click="calibrate = false">Done</Button>
      </Dialog>
    </template>
    <template v-else-if="tool === 'Image'"
      ><input
        type="file"
        aria-label="Choose image"
        accept="image/png,image/jpeg"
        @change="loadImage"
      />{{ s.image ? "Drag on the page to place the image" : "" }}</template
    >
    <template v-else
      ><input type="color" v-model="s.ink" aria-label="Stamp color" />Click the
      page to place this stamp</template
    >
  </div>
</template>
<style scoped>
.options {
  flex: none;
  padding: 6px 12px;
  min-height: 44px;
  gap: 6px;
  border-bottom: var(--line);
  font-size: 12px;
  color: var(--soft);
  white-space: nowrap;
  overflow-x: auto;
  scrollbar-width: thin;
}
.options > * {
  flex: none;
}
.options .ui-button {
  --btn-fg: var(--soft);
}
.options button.ui-button[aria-pressed="true"] {
  color: var(--primary-foreground);
  background: var(--primary);
}
.options select {
  height: 32px;
  width: 78px;
  font-size: 12px;
  padding-left: 9px;
}
.options select[aria-label="Font"] {
  width: 109px;
}
i {
  border-left: var(--line);
  height: 22px;
  margin: 0 3px;
}
input[type="color"] {
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 50%;
  overflow: hidden;
  padding: 0;
  cursor: pointer;
  background: none;
}
input::-webkit-color-swatch-wrapper {
  padding: 0;
}
input::-webkit-color-swatch {
  border: none;
}
.swatch,
.custom {
  width: 20px;
  height: 20px;
  border: 1px solid #0002;
  border-radius: 50%;
}
.swatch[aria-pressed="true"] {
  outline: 2px solid var(--foreground);
  outline-offset: 1px;
}
.custom {
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
}
.custom input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.custom svg {
  z-index: 1;
  pointer-events: none;
  color: white;
  filter: drop-shadow(0 1px 2px #000a);
}
.weights {
  border-radius: 8px;
  gap: 2px;
  background: var(--muted);
  padding: 2px;
}
.weights span {
  border-radius: 50%;
  background: currentColor;
}
.warning {
  color: #d82e3f;
  background: #ffe8eb;
  padding: 2px 8px;
  border-radius: 8px;
}
</style>
