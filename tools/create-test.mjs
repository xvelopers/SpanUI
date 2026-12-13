import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { chromium } from "playwright-core"
import { strFromU8, unzipSync } from "fflate"
import { frameworkIds, frameworks } from "../components/frameworks.ts"
import { componentIds } from "../components/catalog.ts"
import { initial, decode, encode, themeCSS } from "../src/lib/create-theme.ts"
import { mockClipboard } from "./block-exports-test.mjs"

const base = process.env.PREVIEW_URL || "http://127.0.0.1:4000"
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
const page = await browser.newPage({
  viewport: { width: 1280, height: 840 },
  reducedMotion: "reduce",
})
page.setDefaultTimeout(10000)
page.setDefaultNavigationTimeout(30000)
await mockClipboard(page)
const errors = []
page.on("pageerror", (err) => errors.push(err.message))
page.on("response", (response) => {
  if (response.status() >= 400) errors.push(response.url())
})
const preview = page.locator("#create-preview")
const modal = page.getByRole("dialog", { name: "Get Code" })
const button = (name, root = page) =>
  root.getByRole("button", { name, exact: true })
async function choose(label, name) {
  await page
    .getByRole("button", { name: new RegExp("^" + label) })
    .first()
    .click()
  await page.getByRole("menuitem", { name, exact: true }).click()
}
async function openPreviewMenu() {
  const trigger = page.getByRole("combobox", { name: "Preview", exact: true })
  await trigger.click()
  const menu = page.getByRole("listbox", { name: "Preview", exact: true })
  await menu.waitFor()
  const anchor = await trigger.boundingBox()
  const panel = await menu.boundingBox()
  assert.ok(Math.abs(panel.x - anchor.x) < 1)
  assert.ok(Math.abs(panel.width - anchor.width) < 1)
  assert.ok(panel.y >= anchor.y + anchor.height)
  assert.ok(panel.y + panel.height <= page.viewportSize().height)
  const options = menu.getByRole("option")
  assert.equal(await options.count(), componentIds.length + 1)
  assert.deepEqual(
    await options.evaluateAll((items) =>
      items
        .filter((item) => item.scrollWidth > item.clientWidth)
        .map((item) => item.textContent)
    ),
    [],
    "Long preview names should wrap inside the menu"
  )
  return menu
}
async function checkZip(framework) {
  const ready = page.waitForEvent("download")
  await button("Download ZIP", modal).click()
  const download = await ready
  assert.equal(download.suggestedFilename(), "spanui-" + framework + ".zip")
  const files = unzipSync(await readFile(await download.path()))
  const preset = JSON.parse(strFromU8(files["preset.json"]))
  assert.equal(preset.framework, framework)
  assert.equal(preset.icons, "Tabler")
  assert.equal(preset.font, "Inter")
  assert.equal(preset.primary, "#135790cc")
  assert.equal(
    strFromU8(files["theme.css"]),
    themeCSS(preset, ":root", "fonts/inter.woff2")
  )
  assert.ok(files["fonts/inter.woff2"].length > 10000)
  assert.ok(
    files["icons/wallet.svg"] &&
      files["icons/LICENSE.txt"] &&
      files["LICENSE.md"]
  )
  for (const name of componentIds)
    assert.ok(
      files["components/" + name + "." + frameworks[framework].extension]
        ?.length,
      name
    )
  if (framework === "html") {
    assert.match(strFromU8(files["index.html"]), /components\/tabs.html/)
    assert.match(
      strFromU8(files["components/tabs.html"]),
      /href="\.\.\/theme.css"/
    )
  }
  console.log(
    "PASS Create",
    framework,
    componentIds.length,
    "components, preset, font, icons and theme"
  )
}
try {
  assert.deepEqual(decode(encode(initial)), initial)
  assert.deepEqual(decode("bad.foo.#ffGG00.red;}.x.url().17.Blue"), initial)
  await page.goto(base + "/docs/theming", { waitUntil: "networkidle" })
  await page.getByRole("link", { name: "New", exact: true }).click()
  await page.waitForURL(base + "/create")
  await preview.getByRole("heading", { name: "Payout settings" }).waitFor()
  await button("View report").click()
  await button("Done").click()
  await preview.getByRole("slider").press("End")
  await preview.getByText("$1,000.00", { exact: true }).first().waitFor()
  await button("Save settings").click()
  await button("Settings saved").waitFor()
  await choose("Style", "Rounded")
  await choose("Base color", "Slate")
  await choose("Primary color", "Violet")
  await choose("Chart color", "Blue")
  await choose("Font", "Inter")
  await choose("Icon library", "Tabler")
  await choose("Radius", "Small")
  await page.getByRole("radio", { name: "Dark" }).check()
  await page.getByRole("button", { name: "Custom primary color" }).click()
  const colorField = page.getByRole("textbox", {
    name: "Custom primary color hex",
  })
  await colorField.fill("#135790cc")
  await colorField.press("Enter")
  await page.keyboard.press("Escape")
  await page.waitForFunction(() =>
    getComputedStyle(document.querySelector("#create-preview"))
      .getPropertyValue("--primary")
      .includes("#135790cc")
  )
  await button("Share preset", page.locator(".cr-rail")).click()
  const url = await page.evaluate(() => window.lastCopy)
  const expected = "Rounded.Slate.#135790cc.Blue.Inter.Tabler.Small.Dark"
  assert.equal(new URL(url).searchParams.get("preset"), expected)
  await button("Reset theme").click()
  assert.equal(new URL(page.url()).searchParams.get("preset"), encode(initial))
  await button("Shuffle theme").click()
  const shuffled = new URL(page.url()).searchParams.get("preset")
  assert.equal(encode(decode(shuffled)), shuffled)
  await page.goto(url, { waitUntil: "networkidle" })
  await page.locator(".cr-code").click()
  await button("Copy CSS", modal).click()
  assert.equal(
    await page.evaluate(() => window.lastCopy),
    themeCSS(decode(expected))
  )
  for (const id of frameworkIds) {
    await modal
      .getByRole("radio", { name: frameworks[id].label, exact: true })
      .check()
    await modal
      .getByText(
        new RegExp(
          "Download all " + componentIds.length + " " + frameworks[id].label
        )
      )
      .waitFor()
    await checkZip(id)
  }
  await button("Close", modal).click()
  const menu = await openPreviewMenu()
  await menu.getByRole("option", { name: "Tabs", exact: true }).click()
  for (const id of frameworkIds) {
    const label = frameworks[id].label
    await page
      .getByRole("button", { name: /Switch framework, currently/ })
      .click()
    await page.getByRole("menuitem", { name: label, exact: true }).click()
    const frame = page.frameLocator(
      'iframe[title="' + label + ' tabs preview"]'
    )
    await frame.getByRole("tab").first().press("ArrowRight")
    assert.equal(
      await frame.getByRole("tab").nth(1).getAttribute("aria-selected"),
      "true"
    )
    assert.match(
      await frame
        .locator("html")
        .evaluate((el) => getComputedStyle(el).getPropertyValue("--primary")),
      /#135790cc/
    )
  }
  await page.reload({ waitUntil: "networkidle" })
  await page.locator('iframe[title="HTML tabs preview"]').waitFor()
  await page.setViewportSize({ width: 360, height: 800 })
  await openPreviewMenu()
  const selected = menu.getByRole("option", {
    name: "Tabs",
    selected: true,
    exact: true,
  })
  assert.ok(await selected.evaluate((el) => document.activeElement === el))
  await selected.press("Home")
  await page.keyboard.press("Enter")
  await preview.getByRole("heading", { name: "Payout settings" }).waitFor()
  await button("Customize").click()
  await choose("Appearance", "Light")
  await button("Done").click()
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth
    )
  )
  assert.deepEqual(errors, [])
  console.log(
    "PASS Create dashboard, shared presets, component previews and mobile settings"
  )
} finally {
  await browser.close()
}
