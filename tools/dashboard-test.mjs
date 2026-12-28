import assert from "node:assert/strict"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright-core"
import { build, normalizePath } from "vite"
import vue from "@vitejs/plugin-vue"
import { projectFile } from "../components/layouts.ts"

// Render the generated copies with the same child structure in both frameworks.
async function bundle(framework, single) {
  const root = fileURLToPath(
    new URL(
      "./fixtures/" + (single ? "single-" : "") + framework,
      import.meta.url
    )
  )
  const entry = normalizePath(root + "/dashboard-test.js")
  const react = framework === "react"
  const imports = [
    "Grid",
    "Card",
    "CardHeader",
    "CardAction",
    "MetricCard",
    "PageHeader",
    "SidebarHeader",
    "Item",
    "Table",
    "Badge",
  ].map((name) => {
    const file =
      name.replace(/[a-z][A-Z]/g, (s) => s[0] + "-" + s[1]).toLowerCase() +
      (react ? ".tsx" : ".vue")
    return (
      "import " +
      (react ? "{ " + name + " }" : name) +
      ' from "./' +
      (single ? file : projectFile(file)) +
      '"'
    )
  })
  const runtime = react
    ? 'import {createElement as h} from "react";import {createRoot} from "react-dom/client";const mount = node => createRoot(document.querySelector("main")).render(node)'
    : 'import {h as render,createApp} from "vue";const h=(tag,props,...children)=>render(tag,props,typeof tag==="string"?children:()=>children);const mount=node=>createApp({render:()=>node}).mount("main")'
  const source =
    imports.join("\n") +
    "\n" +
    runtime +
    `
    const span = text => h("span",{},text)
    mount(h("div",{},
      h(SidebarHeader,{},h("svg",{viewBox:"0 0 40 40"}),h("span",{"data-brand":""},span("Workspace"),h("small",{},"Studio"))),
      h(PageHeader,{},h("h1",{},"Title"),h("button",{"data-search":"","aria-label":"Search"},h("svg",{width:16,height:16}),span("Search"))),
      h(Grid,{columns:5,responsive:true},...Array.from({length:5},(_,i)=>h(MetricCard,{key:i},h("button",{"data-metric":""},h("svg",{}),h("span",{"data-metric-label":""},"Projects"),h("strong",{},String(i)),h("small",{},"Total"))))),
      h(Grid,{columns:"wide-start",responsive:true},span("A"),span("B")),
      h(Grid,{columns:"auto"},span("A"),span("B")),
      h(Card,{},h(CardHeader,{},h("h2",{},"Hello"),h("p",{},"Description"),h(CardAction,{},span("More")))),
      h("form",{"data-item-list":""},h(Item,{as:"button",onClick:()=>document.title="clicked"},h("span",{"data-item-content":""},span("Long ".repeat(100))),h("small",{"data-item-meta":""},"Today")),h(Item,{as:"a",href:"#project"},"Project")),
      ...["success","warning","info","pending"].map(variant=>h(Badge,{variant,key:variant},variant)),
      h(Table,{},h("div",{"data-table-toolbar":""},"Filters"),h("div",{"data-table-viewport":""},h("table",{},h("tbody",{},h("tr",{},h("td",{},"Data"))))),h("footer",{"data-table-pagination":""},"Next"))
    ))
  `
  const result = await build({
    root,
    configFile: false,
    publicDir: false,
    logLevel: "error",
    plugins: [
      vue(),
      {
        name: "dashboard-test",
        resolveId(id) {
          if (normalizePath(id) === entry) return entry
        },
        load(id) {
          if (id === entry) return source
        },
      },
    ],
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    build: { write: false, lib: { entry, formats: ["iife"], name: "Preview" } },
  })
  return [result].flat().flatMap((r) => r.output)
}

const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
try {
  for (const framework of ["react", "vue"])
    for (const single of [false, true]) {
      const files = await bundle(framework, single)
      const page = await browser.newPage({
        viewport: { width: 1380, height: 850 },
      })
      await page.setContent(
        '<!doctype html><meta name="color-scheme" content="light dark"><main></main>'
      )
      for (const file of files.filter((f) => f.fileName.endsWith(".css")))
        await page.addStyleTag({ content: file.source })
      await page.addScriptTag({
        content: files.find((f) => f.type === "chunk").code,
      })
      page.setDefaultTimeout(4000)
      const style = (selector, key) =>
        page
          .locator(selector)
          .first()
          .evaluate((el, k) => getComputedStyle(el)[k], key)
      const columns = async (size) =>
        (await style('[data-columns="' + size + '"]', "gridTemplateColumns"))
          .split(" ")
          .map(parseFloat)
      assert.equal(await style(".pl-sidebar-header svg", "width"), "40px")
      assert.equal((await columns(5)).length, 5)
      assert.equal(
        (await columns("auto")).filter((width) => width > 0).length,
        2
      )
      const [wide, narrow] = await columns("wide-start")
      assert.ok(Math.abs(wide - 2 * narrow) < 1)
      assert.equal(await style("[data-metric]", "display"), "grid")
      assert.equal(await style(".ui-card-action", "gridColumnStart"), "2")
      for (const q of ["[data-table-toolbar]", "[data-table-pagination]"])
        assert.equal(await style(q, "display"), "flex")
      const row = page.locator("button.ui-item")
      assert.equal(await row.getAttribute("type"), "button")
      await row.press("Enter")
      assert.equal(await page.title(), "clicked")
      assert.equal(
        await page.locator("a.ui-item").getAttribute("href"),
        "#project"
      )
      for (const colorScheme of ["light", "dark"]) {
        await page.emulateMedia({ colorScheme })
        const tones = await page
          .locator(".ui-badge")
          .evaluateAll((nodes) => nodes.map((el) => getComputedStyle(el).color))
        assert.equal(new Set(tones).size, 4)
      }
      await page.setViewportSize({ width: 390, height: 844 })
      assert.equal((await columns(5)).length, 2)
      assert.equal((await columns("wide-start")).length, 1)
      assert.equal(await style("[data-search] span", "display"), "none")
      assert.equal(await style("[data-item-meta]", "display"), "none")
      assert.ok(await row.evaluate((el) => el.scrollWidth <= el.clientWidth))
      await page.close()
      console.log(
        "PASS",
        framework,
        single ? "standalone" : "modular",
        "dashboard controls"
      )
    }
} finally {
  await browser.close()
}
