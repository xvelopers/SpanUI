import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { chromium } from "playwright-core"
import { strFromU8, unzipSync } from "fflate"
import { componentIds } from "../components/catalog.ts"
import { frameworks, nativeIds } from "../components/frameworks.ts"
import {
  useStandaloneScripts,
  mockClipboard,
  checkExports,
} from "./block-exports-test.mjs"

const base = process.env.PREVIEW_URL || "http://127.0.0.1:4000"
const read = (key) =>
  readFile(new URL("../public/standalone/" + key, import.meta.url))
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
try {
  const page = await browser.newPage()
  await useStandaloneScripts(page)
  await mockClipboard(page)
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  const inventory = new Map()
  for (const fw of ["html", ...nativeIds]) {
    const entries = []
    for (const id of componentIds) {
      const prefix = fw + "-" + id
      const examples = JSON.parse(await read(prefix + ".json"))
      assert.ok(examples.length, prefix + " needs examples")
      const metadata = examples.map(({ title, suffix }) => ({ title, suffix }))
      if (fw === "html") inventory.set(id, metadata)
      assert.deepEqual(metadata, inventory.get(id), prefix)
      for (const { suffix, code } of examples) {
        const key = prefix + "--" + suffix
        const archive = unzipSync(await read(key + ".zip"))
        const name =
          fw === "html"
            ? id + ".html"
            : id + "." + suffix + "." + frameworks[fw].extension
        assert.equal(strFromU8(archive[name]), code, key)
        assert.equal(
          strFromU8(
            await read(key + (fw === "html" ? "-modular" : "") + ".txt")
          ),
          code,
          key
        )
        const single = strFromU8(await read(key + "-standalone.txt"))
        assert.ok(single.includes("ui-" + id), key)
        if (fw === "html")
          assert.equal(single, strFromU8(await read(key + ".txt")))
        entries.push({ key, id })
      }
    }
    await page.goto(base + "/standalone/" + fw + "-button.html")
    for (let i = 0; i < entries.length; i += 6) {
      const failures = await page.evaluate(
        async (batch) => {
          return (
            await Promise.all(
              batch.map(async ({ key, id }) => {
                const frame = document.createElement("iframe")
                frame.width = 310
                frame.height = 530
                frame.src = key + ".html"
                const loaded = new Promise((done) => (frame.onload = done))
                document.body.append(frame)
                await loaded
                const doc = frame.contentDocument
                await doc.fonts.ready
                await new Promise((resolve) => requestAnimationFrame(resolve))
                const el = doc.querySelector(".ui-" + id)
                const width = doc.documentElement.scrollWidth
                frame.remove()
                if (!el) return key + " missing component"
                if (width > 311) return key + " width " + width
              })
            )
          ).filter(Boolean)
        },
        entries.slice(i, i + 6)
      )
      errors.push(...failures)
    }
    console.log(
      "Checked",
      fw,
      entries.length,
      "example previews and downloads",
      errors.slice(0, 20)
    )
    await page.goto(base + "/standalone/" + fw + "/examples")
    await page
      .getByRole("searchbox", { name: "Search examples" })
      .fill("Accordion Multiple")
    const link = page.getByRole("link", { name: "Multiple", exact: true })
    await link.click()
    await page.waitForURL(
      base + "/docs/components/" + fw + "/accordion#example-multiple"
    )
    const section = page.getByRole("region", { name: "Multiple", exact: true })
    const frame = section.frameLocator("iframe")
    await frame.locator("details[open]").nth(1).waitFor()
    await frame.locator("summary").first().click()
    assert.equal(await frame.locator("details[open]").count(), 1)
    await checkExports(
      section,
      fw + "-accordion--multiple",
      fw === "html" ? "-modular" : ""
    )
    await section.getByRole("button", { name: "Code", exact: true }).click()
    await section.locator("pre code").waitFor()
    await page.goto(base + "/standalone/" + fw + "-number-field--form.html")
    const seats = page.getByRole("spinbutton")
    await seats.waitFor()
    assert.equal(await seats.inputValue(), "3", fw + " starting quantity")
    await page.getByRole("button", { name: "Increase" }).click()
    assert.equal(await seats.inputValue(), "4", fw + " first increment")
    await page.goto(base + "/standalone/" + fw + "-select--groups.html")
    const trigger = page.getByRole("combobox")
    await trigger.click()
    await page.getByText("Vegetables", { exact: true }).waitFor()
    await page.getByRole("option", { name: "Carrot" }).click()
    await page.getByRole("combobox").getByText("Carrot").waitFor()
    console.log(
      "PASS",
      fw,
      "catalog, deep link, Accordion interaction, source and copies"
    )
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
