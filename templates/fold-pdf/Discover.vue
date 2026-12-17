<script setup lang="ts">
import {
  Compass,
  Coffee,
  X,
  Megaphone,
  Sparkles,
  Download,
  Monitor,
  Laptop,
  Globe,
  ArrowUpRight,
} from "@lucide/vue"
import { ref } from "vue"
import Button from "./spanui/components/button.vue"
import Badge from "./spanui/components/badge.vue"
import Card from "./spanui/components/card.vue"
import Dialog from "./spanui/components/dialog.vue"

defineEmits<{ action: [id: string]; close: [] }>()
const updates = [
  [
    "Dec 5",
    "Six new document templates",
    "Start with an invoice, a timesheet or meeting notes. Edit the text before printing.",
  ],
  [
    "Nov 28",
    "Search all 15 tools from the command palette",
    "Press Ctrl or ⌘ and K to find a tool anywhere in your workspace.",
  ],
  [
    "Nov 20",
    "Open a folder in one step",
    "Choose a folder to list its PDFs under Recent. Files stay on your device.",
  ],
]
const platforms = [
  {
    icon: Monitor,
    title: "Windows",
    hint: "Use offline in Edge or Chrome",
    instructions:
      "Open Downloads in File Explorer. Double-click FoldPDF.html to launch the workspace in your browser.",
  },
  {
    icon: Laptop,
    title: "macOS",
    hint: "Open from Finder in Safari",
    instructions:
      "Find FoldPDF.html in your Downloads folder in Finder. Open it with Safari or Chrome.",
  },
  {
    icon: Monitor,
    title: "Linux",
    hint: "Run locally in Firefox or Chromium",
    instructions:
      "Open FoldPDF.html from your file manager with Firefox or Chromium.",
  },
  {
    icon: Globe,
    title: "Chrome",
    hint: "Keep FoldPDF in your bookmarks",
    instructions:
      "Open FoldPDF.html in Chrome and bookmark the page. Keep the downloaded file in the same folder so the bookmark stays valid.",
  },
]
const selected = ref<(typeof platforms)[number]>()
const showDownloads = ref(false)
// The gallery serves the bundled HTML directly. Extracted Vite projects include it beside index.html.
const offline =
  location.protocol === "file:" || location.pathname.endsWith("fold-pdf.html")
    ? location.href.split("#")[0]
    : "./preview.html"
function downloads(platform?: (typeof platforms)[number]) {
  selected.value = platform
  showDownloads.value = true
}
</script>
<template>
  <aside aria-label="Discover">
    <header class="row">
      <Compass /> Discover
      <Button class="coffee" size="sm" @click="$emit('action', 'support')"
        ><Coffee />Buy me a coffee</Button
      >
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label="Close Discover"
        @click="$emit('close')"
        ><X
      /></Button>
    </header>
    <div class="feed">
      <h2 class="row"><Megaphone />What’s new</h2>
      <Button
        v-for="([date, title, body], i) in updates"
        :key="date"
        class="news"
        variant="ghost"
        @click="$emit('action', ['new', 'commands', 'folder'][i])"
      >
        <span class="row"
          >{{ date }}<Badge v-if="!i" variant="secondary">New</Badge></span
        >
        <strong>{{ title }}</strong>
        <small>{{ body }}</small>
      </Button>
      <Card class="feature">
        <div>
          <div class="row">
            <Sparkles />FoldPDF on your desktop <span>Featured</span>
          </div>
          <small
            >Save a copy to your computer and open PDFs offline in your
            browser.</small
          >
          <a class="download" :href="offline" download="FoldPDF.html"
            ><Download />Get the offline version</a
          >
        </div>
      </Card>
      <h2>Get FoldPDF everywhere</h2>
      <Button
        v-for="item in platforms"
        :key="item.title"
        class="platform"
        variant="ghost"
        @click="downloads(item)"
      >
        <span class="tile"><component :is="item.icon" /></span>
        <span
          >{{ item.title }}<small>{{ item.hint }}</small></span
        >
        <ArrowUpRight class="arrow" />
      </Button>
      <Button size="sm" variant="ghost" class="all" @click="downloads()"
        >See all downloads</Button
      >
      <Card class="support">
        <div>
          <div class="row"><Coffee />Keep FoldPDF free</div>
          <small
            >FoldPDF works locally without an account. If it saved you time,
            consider buying us a coffee.</small
          >
          <Button class="coffee" @click="$emit('action', 'support')"
            ><Coffee />Buy me a coffee</Button
          >
        </div>
      </Card>
    </div>
    <Dialog
      v-model:open="showDownloads"
      :title="selected ? 'FoldPDF for ' + selected.title : 'Download FoldPDF'"
    >
      <p>
        The offline version is a single HTML file. It includes the workspace and
        its tools, without your documents or drafts.
      </p>
      <p v-if="selected">{{ selected.instructions }}</p>
      <template v-else>
        <Button
          v-for="item in platforms"
          :key="item.title"
          variant="outline"
          @click="downloads(item)"
          ><component :is="item.icon" />{{ item.title }}</Button
        >
      </template>
      <a class="download" :href="offline" download="FoldPDF.html"
        ><Download />Download FoldPDF.html</a
      >
    </Dialog>
  </aside>
</template>
<style scoped>
aside {
  width: min(340px, 100%);
  flex: none;
  background: var(--chrome);
  display: flex;
  flex-direction: column;
  border-left: var(--line);
}
header {
  height: 49px;
  flex: none;
  padding: 0 16px;
  border-block: var(--line);
  font-weight: 600;
}
header .coffee,
.support .coffee {
  background: #ffdf00;
  color: #151515;
  margin-left: auto;
  font-size: 12px;
  gap: 6px;
}
header .coffee:hover,
.support .coffee:hover {
  background: #f6d200;
}
.feed {
  overflow: auto;
  padding: 16px;
  scrollbar-width: thin;
}
h2 {
  margin: 0 0 6px;
  color: var(--muted-foreground);
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}
h2 svg,
.feature svg {
  width: 14px;
}
.news,
.platform {
  display: flex;
  width: 100%;
  height: auto;
  text-align: left;
  white-space: normal;
  padding: 6px 7px;
  align-items: start;
  flex-direction: column;
  gap: 2px;
  --btn-muted: #e4eaed;
}
.news .row {
  font-size: 11px;
  line-height: 16px;
  color: var(--muted-foreground);
}
.news .ui-badge {
  height: 17px;
  font-size: 10px;
  padding: 1px 5px;
  background: #dce1e4;
}
.news + .news {
  margin-top: 12px;
}
small {
  font-weight: 400;
  line-height: 20px;
}
.feature,
.support {
  margin: 22px 0 20px;
  --space: 14px;
  box-shadow: none;
  border: var(--line);
}
.feature .row,
.support .row {
  font-weight: 600;
  gap: 6px;
  margin-bottom: 4px;
}
.feature span {
  margin-left: auto;
  text-transform: uppercase;
  color: var(--muted-foreground);
  font-size: 9px;
  font-weight: 400;
}
.download,
.support button {
  width: 100%;
  margin-top: 12px;
  font-size: 12px;
}
.download {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: var(--radius);
  color: white;
  background: var(--primary);
  height: 32px;
  font-weight: 650;
  text-decoration: none;
}
.download:hover {
  background: #333;
}
.support {
  margin: 16px 0 0;
  border-color: #efcf17;
  --card: #ffdf001a;
}
.support svg,
.coffee {
  --btn-icon: 14px;
}
.platform {
  flex-direction: row;
  align-items: center;
  justify-content: start;
  gap: 12px;
  font-weight: 600;
  --btn-muted: #f6f6f6;
}
.platform .arrow {
  --btn-icon: 14px;
  color: var(--muted-foreground);
  opacity: 0;
  margin-left: auto;
}
.platform:is(:hover, :focus-visible) .arrow {
  opacity: 1;
}
.tile {
  flex: none;
  display: grid;
  place-items: center;
  background: white;
  border: var(--line);
  width: 32px;
  height: 32px;
  border-radius: 8px;
}
.all {
  --btn-fg: var(--muted-foreground);
  font-size: 12px;
}
</style>
