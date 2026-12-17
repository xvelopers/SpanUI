<script setup lang="ts">
import { ref } from "vue"
import { Download, Info } from "@lucide/vue"
import NativeSelect from "./spanui/components/native-select.vue"
import Slider from "./spanui/components/slider.vue"
import Input from "./spanui/components/input.vue"
import Button from "./spanui/components/button.vue"
import Card from "./spanui/components/card.vue"
import OptionStrip from "./OptionStrip.vue"
import { preferences as prefs, accents } from "./preferences"

defineEmits<{ clear: []; toggle: [] }>()
defineProps<{ recent: number }>()
const languages = [
  "English",
  "Dutch",
  "German",
  "French",
  "Spanish",
  "Italian",
  "Portuguese",
  "Japanese",
  "Chinese",
  "Arabic",
]
const providers = ["Built-in", "Ollama", "LM Studio", "Custom API"]
const details = ref(false)
</script>
<template>
  <div class="page settings">
    <h1>Settings</h1>
    <p>
      Customize your workspace and preview AI and recognition options.
      Preferences last for this session. No documents are sent to a provider.
    </p>
    <h2>Appearance</h2>
    <Card class="group">
      <div>
        <label for="language"
          >Language<small
            >Preview the preferred interface language. This template uses
            English labels.</small
          ></label
        >
        <NativeSelect id="language" v-model="prefs.language"
          ><option>System default (English)</option>
          <option v-for="l in languages" :key="l">{{ l }}</option></NativeSelect
        >
      </div>
      <div>
        <span>Theme<small>Color scheme for the workspace.</small></span
        ><OptionStrip
          name="Theme"
          v-model="prefs.theme"
          :items="['Light', 'Dark']"
        />
      </div>
      <div>
        <span
          >Form field skin<small
            >Use a blue or neutral background on sample fields.</small
          ></span
        ><OptionStrip
          name="Form field skin"
          v-model="prefs.skin"
          :items="['Blue', 'Default']"
        />
      </div>
      <div>
        <span
          >Accent color<small
            >Primary buttons and selected controls.</small
          ></span
        >
        <div class="row swatches">
          <button
            v-for="(hex, name) in accents"
            :key="name"
            :title="name"
            :aria-label="name + ' accent'"
            :aria-pressed="prefs.color === hex"
            :style="{ background: hex }"
            @click="prefs.color = hex"
          />
        </div>
      </div>
    </Card>
    <h2>AI provider</h2>
    <Card class="group">
      <div>
        <span>Provider<small>Choose a model source for the demo.</small></span
        ><OptionStrip
          name="Provider"
          v-model="prefs.provider"
          :items="providers"
        />
      </div>
      <template v-if="prefs.provider === 'Built-in'">
        <div>
          <span
            >Model<small
              >Choose a larger model for quality or a smaller one for
              speed.</small
            ></span
          >
          <OptionStrip
            name="Model"
            v-model="prefs.model"
            :items="['Gemma 4', 'Gemma 3 1B', 'Qwen2.5 0.5B']"
          />
        </div>
        <div>
          <span
            >Download<small
              >{{ prefs.model }} · Preview the local model setup.</small
            ></span
          >
          <Button size="sm" :aria-expanded="details" @click="details = !details"
            ><Download />Download model</Button
          >
        </div>
        <div v-if="details">
          <Info /><small
            >This template has no inference engine. The download control is a
            preview and does not fetch any model files.</small
          >
        </div>
      </template>
      <template v-else>
        <div>
          <label for="endpoint"
            >Endpoint<small
              >For display only. No connection is made.</small
            ></label
          ><Input
            type="url"
            id="endpoint"
            :placeholder="
              prefs.provider === 'Ollama'
                ? 'http://localhost:11434'
                : 'https://example.com/v1'
            "
            v-model="prefs.endpoint"
          />
        </div>
        <div>
          <label for="model">Model name</label
          ><Input
            id="model"
            v-model="prefs.remoteModel"
            placeholder="Model ID"
          />
        </div>
      </template>
    </Card>
    <h2>Generation</h2>
    <Card class="group">
      <div>
        <span
          >Temperature<small
            >Lower values favor consistency. Higher values allow more
            variation.</small
          ></span
        >
        <div class="row range">
          <Slider
            aria-label="Temperature"
            v-model="prefs.temperature"
            :min="0"
            :max="1"
            step="0.1"
          /><output>{{ prefs.temperature.toFixed(1) }}</output>
        </div>
      </div>
      <div>
        <span
          >Document context<small
            >Maximum characters included with each request.</small
          ></span
        >
        <div class="row range">
          <Slider
            aria-label="Document context"
            v-model="prefs.context"
            :min="1000"
            :max="32000"
            :step="1000"
          /><output>{{ prefs.context.toLocaleString("en-US") }}</output>
        </div>
      </div>
    </Card>
    <h2>OCR</h2>
    <Card class="group"
      ><div>
        <label for="ocr"
          >Recognition language<small
            >Preferred language for scanned text in this demo.</small
          ></label
        ><NativeSelect id="ocr" v-model="prefs.ocr"
          ><option v-for="l in languages" :key="l">
            {{ l }}
          </option></NativeSelect
        >
      </div></Card
    >
    <h2>Workspace</h2>
    <Card class="group"
      ><div>
        Discover<Button variant="outline" size="sm" @click="$emit('toggle')"
          >Toggle Discover panel</Button
        >
      </div>
      <div>
        Recent files<Button
          variant="outline"
          size="sm"
          :disabled="!recent"
          @click="$emit('clear')"
          >Clear recent files ({{ recent }})</Button
        >
      </div></Card
    >
  </div>
</template>
<style scoped>
.settings {
  max-width: 672px;
}
.settings h2 {
  font-size: 14px;
  line-height: 20px;
  margin: 20px 0 8px;
}
.settings .group {
  border: var(--line);
  border-radius: 8px;
  box-shadow: none;
  padding: 0;
  gap: 0;
}
.group > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 62px;
  padding: 12px 16px;
}
.group > div + div {
  border-top: var(--line);
}
small {
  margin-top: 3px;
}
.group :is(select, .ui-input, .range) {
  width: 224px;
  flex: none;
  height: 32px;
  font-size: 12px;
}
.range output {
  flex: none;
  color: var(--soft);
  min-width: 28px;
  text-align: right;
}
.swatches {
  flex: none;
  gap: 6px;
}
.swatches button {
  width: 24px;
  height: 24px;
  border: 1px solid #8882;
  border-radius: 50%;
}
.swatches [aria-pressed="true"] {
  outline: 2px solid var(--foreground);
  outline-offset: 2px;
}
@container (max-width:660px) {
  .group > div {
    align-items: flex-start;
    flex-direction: column;
    gap: 10px;
  }
  .group .choices {
    max-width: 100%;
  }
  .swatches {
    flex-wrap: wrap;
  }
  .group :is(select, .ui-input, .range) {
    max-width: 100%;
  }
}
</style>
