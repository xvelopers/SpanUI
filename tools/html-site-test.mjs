import assert from "node:assert/strict"
import { chromium } from "playwright-core"
import { mockClipboard } from "./block-exports-test.mjs"
import { componentIds } from "../components/catalog.ts"

const base = process.env.PREVIEW_URL || "http://127.0.0.1:4000"
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
const page = await browser.newPage({
  reducedMotion: "reduce",
  colorScheme: "dark",
})
const errors = []
page.on("pageerror", (e) => errors.push(e.message))
page.setDefaultTimeout(9000)
await mockClipboard(page)
try {
  await page.goto(base + "/standalone/html")
  const sections = page.locator('[data-slot="standalone-preview"]')
  assert.equal(await sections.count(), componentIds.length)
  await page.getByRole("searchbox", { name: "Filter components" }).fill("tabs")
  await page.waitForFunction(
    () =>
      document.querySelectorAll('[data-slot="standalone-preview"]').length === 1
  )
  await page.getByRole("button", { name: "Violet" }).click()
  await page.waitForURL(/color=violet/)
  await sections.getByRole("button", { name: "Copy component" }).click()
  await page.waitForFunction(() =>
    window.lastCopy?.includes("--primary: light-dark(")
  )
  await sections.getByRole("link", { name: "Tabs", exact: true }).click()
  await page.waitForURL(base + "/docs/components/html/tabs")
  const menu = page.getByRole("button", {
    name: /Switch framework, currently HTML/,
  })
  await menu.waitFor()
  const demo = page.frameLocator('[data-slot="standalone-preview"] iframe')
  await demo.getByRole("tab").nth(1).click()
  assert.equal(
    await demo.getByRole("tab").nth(1).getAttribute("aria-selected"),
    "true"
  )
  const copy = page.getByRole("button", { name: "Copy component" })
  await copy.click()
  await page.waitForFunction(
    () =>
      window.lastCopy?.includes("<script>") &&
      !window.lastCopy.includes("--primary: light-dark(")
  )
  const source = await (await fetch(base + "/standalone/html-tabs.txt")).text()
  assert.equal(await page.evaluate(() => window.lastCopy), source)
  const controls = page.getByRole("group", { name: "Source files" })
  for (const [label, suffix] of [
    ["CSS", "-css"],
    ["JavaScript", "-js"],
    ["All", ""],
    ["HTML", "-modular"],
  ]) {
    await controls.getByText(label, { exact: true }).click()
    const expected = await (
      await fetch(base + "/standalone/html-tabs" + suffix + ".txt")
    ).text()
    await page.locator("figure.source-panel button").click()
    await page.waitForFunction(
      (expected) => window.lastCopy === expected,
      expected
    )
  }
  assert.equal(
    await page
      .getByRole("link", { name: "Download ZIP", exact: true })
      .getAttribute("href"),
    "/standalone/html-tabs.zip"
  )
  await page
    .getByRole("navigation", { name: "Framework", exact: true })
    .getByRole("link", { name: "Vue" })
    .click()
  await page.waitForURL(base + "/docs/components/vue/tabs")
  await page
    .getByRole("button", { name: /Switch framework, currently Vue/ })
    .click()
  await page.getByRole("menuitem", { name: "HTML", exact: true }).click()
  await page.waitForURL(base + "/docs/components/html/tabs")
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto(base + "/docs/components/html/button")
  await page.getByRole("group", { name: "Source files" }).waitFor()
  assert.equal(await page.getByRole("radio", { name: "JavaScript" }).count(), 0)
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth
    )
  )
  await page.goto(base + "/docs/components/html/color-picker")
  const styles = page.getByRole("group", { name: "Picker style" })
  for (const style of ["Circle", "Swatch", "Inline", "Default"]) {
    await styles.getByText(style, { exact: true }).click()
    const variant = style.toLowerCase()
    const picker = demo.locator(
      '.ui-color-picker[data-variant="' + variant + '"]'
    )
    if (style !== "Inline")
      await picker.getByRole("button", { name: "Accent color" }).click()
    await picker.getByRole("slider", { name: "Hue" }).waitFor()
    await copy.click()
    await page.waitForFunction(
      (value) => window.lastCopy?.includes('data-variant="' + value + '"'),
      variant
    )
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      )
    )
  }
  console.log("PASS HTML picker styles and variant-specific copies")
  assert.deepEqual(errors, [])
  console.log(
    "PASS HTML gallery, theming, preview interaction, snippets, separate files, framework switching and mobile layout"
  )
} finally {
  await browser.close()
}
