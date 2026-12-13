import { checkColorPicker } from "./check-color-picker.mjs"
import assert from "node:assert/strict"
import { mkdtemp, readFile, rmdir, unlink, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import { chromium } from "playwright-core"
import { strFromU8, unzipSync } from "fflate"
import { componentIds } from "../components/catalog.ts"

const output = new URL("../public/standalone/", import.meta.url)
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
const temp = await mkdtemp(join(tmpdir(), "spanui-html-"))
const files = []
const errors = []
try {
  const page = await browser.newPage({
    viewport: { width: 360, height: 640 },
    reducedMotion: "reduce",
  })
  page.setDefaultTimeout(3000)
  page.on("pageerror", (e) => errors.push([page.url(), e.message]))
  page.on("requestfailed", (request) =>
    errors.push([page.url(), request.url()])
  )
  await page.context().setOffline(true)
  let scripts = 0
  for (const id of componentIds) {
    const read = (suffix) => readFile(new URL("html-" + id + suffix, output))
    const snippet = strFromU8(await read(".txt"))
    const zipped = unzipSync(await read(".zip"))
    const manifest = JSON.parse(strFromU8(await read("-manifest.json")))
    const entry = id + ".html"
    const filenames = [entry, id + ".css"]
    if (manifest.javascript) {
      scripts++
      filenames.push(id + ".js")
      assert.ok(snippet.includes(strFromU8(zipped[id + ".js"])), id)
    } else assert.doesNotMatch(snippet, /<script/i, id)
    assert.deepEqual(Object.keys(zipped), filenames, id)
    assert.deepEqual(manifest.files, filenames, id)
    assert.ok(snippet.includes(strFromU8(zipped[id + ".css"])), id)
    assert.doesNotMatch(
      snippet,
      /\.\.\/(?:styles|core)\/|\?raw|<script[^>]+src=/,
      id
    )
    for (const file of filenames) {
      const path = join(temp, file)
      await writeFile(path, zipped[file], { flag: "wx" })
      files.push(path)
    }
    for (const format of ["zip", "snippet"]) {
      if (format === "zip")
        await page.goto(pathToFileURL(join(temp, entry)).href)
      else
        await page.setContent(
          "<!doctype html><html><body>" + snippet + "</body></html>"
        )
      const result = await page.evaluate(() => ({
        styled: document.styleSheets.length > 0,
        root: !!document.querySelector("[class*=ui-]"),
        overflow: document.documentElement.scrollWidth - innerWidth,
      }))
      assert.ok(result.styled && result.root, id + " " + format)
      if (result.overflow > 1) errors.push([id, format, result.overflow])
      if (id === "color-picker") {
        await checkColorPicker(page.locator(".ui-color-picker"))
      } else if (id === "button") {
        assert.equal(
          await page
            .getByRole("button")
            .evaluate((el) => getComputedStyle(el).display),
          "inline-flex"
        )
      } else if (id === "tabs") {
        await page.getByRole("tab").nth(1).click()
        assert.equal(
          await page.getByRole("tab").nth(1).getAttribute("aria-selected"),
          "true"
        )
        assert.equal(await page.getByRole("tabpanel").count(), 1)
      } else if (id === "dialog") {
        await page.getByRole("button", { name: "Edit profile" }).click()
        await page.getByRole("dialog").waitFor()
        await page.keyboard.press("Escape")
        await page.getByRole("dialog").waitFor({ state: "hidden" })
      } else if (id === "slider") {
        await page.getByRole("slider").press("End")
        assert.equal(
          await page
            .getByRole("slider")
            .evaluate((el) => el.style.getPropertyValue("--fill")),
          "100%"
        )
      } else if (id === "segmented-control") {
        await page.getByText("Month").click()
        assert.ok(await page.getByRole("radio", { name: "Month" }).isChecked())
      }
    }
  }
  assert.deepEqual(errors, [])
  console.log(
    "PASS offline HTML snippets and ZIPs:",
    componentIds.length,
    "components,",
    scripts,
    "with JavaScript"
  )
} finally {
  await browser.close()
  for (const file of files) await unlink(file)
  await rmdir(temp)
}
