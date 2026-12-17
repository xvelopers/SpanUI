import { frameworkIds, frameworks } from "../components/frameworks.ts"
import { projectFile, projectSuffix } from "../components/layouts.ts"
import assert from "node:assert/strict"
import { checkBranding } from "./branding.mjs"
import { readFile } from "node:fs/promises"
import { strFromU8, unzipSync } from "fflate"
import { chromium } from "playwright-core"

import {
  checkExports,
  mockClipboard,
  useStandaloneScripts,
} from "./block-exports-test.mjs"
import { formFile } from "./form-files.mjs"

const base = process.env.PREVIEW_URL || "http://127.0.0.1:4000"
const folder = new URL("../public/standalone/", import.meta.url)
const read = (name) =>
  readFile(new URL(name + ".json", folder), "utf8").then(JSON.parse)
const { converted } = await read("index")
async function load(path) {
  const response = await fetch(base + path)
  assert.equal(response.status, 200, path)
  const html = await response.text()
  assert.ok(html.includes("<h1"), path + " needs prerendered content")
  const visible = html.replace(/<script[\s\S]*?<\/script>/g, "")
  assert.ok(visible.includes("SpanUI"), path + " missing SpanUI branding")
  checkBranding(visible, path)
  const legacy = visible.match(
    /Base UI|React Aria|Radix UI|v0\.dev|vercel\.com|\/docs\/components\/(base|aria|radix)\//i
  )
  assert.ok(!legacy, path + " contains " + legacy?.[0])
  return html
}
for (const path of [
  "/",
  "/docs",
  "/docs/theming",
  "/docs/installation",
  "/docs/mcp",
  ...frameworkIds.map((fw) => "/standalone/" + fw),
]) {
  await load(path)
}
for (const name of ["base", "aria", "radix"]) {
  const response = await fetch(base + "/docs/components/" + name + "/trace")
  assert.equal(new URL(response.url).pathname, "/docs/components/react/trace")
  await response.body?.cancel()
}
for (const framework of frameworkIds) {
  const catalog = await load("/standalone/" + framework + "/examples")
  const todo = [...converted]
  let count = 0
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (todo.length) {
        const id = todo.shift()
        const key = framework + "-" + id
        const path = "/docs/components/" + framework + "/" + id
        const html = await load(path)
        const switcher = html.match(
          /<nav aria-label="Framework"[^>]*>([\s\S]+?)<\/nav>/
        )?.[1]
        assert.ok(switcher, path + " missing switcher")
        assert.equal(switcher.match(/<a /g).length, frameworkIds.length, path)
        for (const fw of frameworkIds) {
          assert.ok(
            switcher.includes('href="/docs/components/' + fw + "/" + id + '"'),
            path + " missing link to " + fw
          )
          assert.ok(
            switcher.includes(">" + frameworks[fw].label + "</a>"),
            path
          )
        }
        const variants = await read(key)
        for (const suffix of ["", ...variants.map((v) => v.suffix)]) {
          const src =
            "/standalone/" + key + (suffix ? "--" + suffix : "") + ".html"
          assert.ok(html.includes('src="' + src + '"'), src)
          const hash = suffix ? "#example-" + suffix : ""
          assert.ok(catalog.includes('href="' + path + hash + '"'), path + hash)
          count++
        }
      }
    })
  )
  console.log(
    "PASS",
    framework,
    converted.length,
    "pages and",
    count,
    "previews"
  )
}
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
try {
  const page = await browser.newPage()
  await mockClipboard(page)
  await useStandaloneScripts(page)
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.setDefaultTimeout(7500)
  for (const framework of ["react", "vue"]) {
    const ext = framework === "react" ? ".tsx" : ".vue"
    for (const { name, code, parts, helpers = [] } of await read(
      framework + "-pages"
    )) {
      const key = framework + "-page-" + name
      const html = await load("/standalone/" + framework + "/examples/" + name)
      assert.ok(html.includes(key + ".zip") && html.includes(key + ".html"))
      await page.goto(base + "/standalone/" + framework + "/examples/" + name)
      await checkExports(page.locator('[data-slot="standalone-example"]'), key)
      const download = await fetch(base + "/standalone/" + key + ".zip")
      assert.equal(download.status, 200)
      const files = unzipSync(new Uint8Array(await download.arrayBuffer()))
      assert.deepEqual(
        Object.keys(files).sort(),
        [
          ...parts.map((part) => projectFile(part + ext)),
          "page-" + name + ext,
          ...helpers.map(projectFile),
        ].sort()
      )
      assert.equal(strFromU8(files["page-" + name + ext]), code)
      for (const helper of helpers) {
        const path =
          helper === "icons.ts"
            ? key + "-icons.txt"
            : formFile(framework, helper)
        assert.equal(
          strFromU8(files[projectFile(helper)]),
          await readFile(new URL(path, folder), "utf8")
        )
      }
      for (const part of parts)
        assert.equal(
          strFromU8(files[projectFile(part + ext)]),
          await readFile(
            new URL(framework + "-" + part + projectSuffix(part), folder),
            "utf8"
          )
        )
      await page.setViewportSize({ width: 360, height: 800 })
      await page.goto(base + "/standalone/" + key + ".html")
      await page.locator("h1").waitFor()
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth
        ),
        key + " mobile overflow"
      )
      await page.setViewportSize({ width: 1100, height: 800 })
      if (name === "tasks") {
        await page.getByRole("combobox").click()
        await page.getByRole("option", { name: "Done" }).click()
        await page.getByText("2 of 8 tasks").waitFor()
        await page.getByRole("searchbox").fill("billing")
        await page.getByText("1 of 8 tasks").waitFor()
      } else if (name === "playground") {
        await page.locator("textarea").fill("A few words")
        await page.getByRole("combobox").click()
        await page.getByRole("option", { name: "Word count" }).click()
        await page.getByText("Run", { exact: true }).click()
        await page.getByText("3 words").waitFor()
      } else if (name === "authentication") {
        await page.locator("input").fill("example@example.com")
        await page.getByRole("button").click()
        await page.getByText(/Email accepted/).waitFor()
      } else if (name === "rtl") {
        await page.locator("input[name=name]").fill("سارة")
        await page.locator("input[name=email]").fill("sara@example.com")
        await page.locator("button[type=submit]").click()
        await page.getByText(/تم حفظ/).waitFor()
      } else if (name === "dashboard") {
        const event = page.waitForEvent("download")
        await page.getByRole("button", { name: "Download CSV" }).click()
        assert.equal((await event).suggestedFilename(), "revenue.csv")
      }
      assert.deepEqual(errors, [])
      console.log("PASS", key, "ZIP sources, mobile layout and interaction")
    }
  }
} finally {
  await browser.close()
}
