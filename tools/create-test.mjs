import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { chromium } from "playwright-core"
import { strFromU8, unzipSync } from "fflate"
import { frameworkIds, frameworks } from "../components/frameworks.ts"
import { componentIds } from "../components/catalog.ts"
import { themeSetup } from "../src/lib/theme-setup.ts"
import {
  changeStyle,
  initial,
  decode,
  encode,
  themeCSS,
  fontAsset,
  styles,
} from "../src/lib/create-theme.ts"
import { mockClipboard } from "./block-exports-test.mjs"

import { layoutIds } from "../components/layouts.ts"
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
async function checkZip(framework, expected) {
  const ready = page.waitForEvent("download")
  await button("Download ZIP", modal).click()
  const download = await ready
  assert.equal(download.suggestedFilename(), "spanui-" + framework + ".zip")
  const files = unzipSync(await readFile(await download.path()))
  assert.ok(
    !Object.keys(files).some((path) => path.startsWith("spanui/layouts/"))
  )
  const readme = strFromU8(files["README.md"])
  assert.ok(readme.includes(themeSetup[framework].code))
  assert.ok(readme.includes(themeSetup[framework].entry))
  if (framework === "angular")
    assert.match(readme, /from "\.\.\/spanui\/components\/button"/)
  const preset = JSON.parse(strFromU8(files["preset.json"]))
  assert.equal(preset.framework, framework)
  assert.equal(encode(preset), encode(expected))
  assert.equal(new URL(preset.url).searchParams.get("preset"), encode(expected))
  const font = "fonts/" + fontAsset(expected.font) + ".woff2"
  assert.equal(
    strFromU8(files["spanui/theme.css"]),
    themeCSS(preset, ":root", (face) => "fonts/" + fontAsset(face) + ".woff2")
  )
  assert.ok(files["spanui/" + font].length > 10000)
  assert.ok(files["spanui/fonts/LICENSE.txt"].length > 100)
  if (preset.style === "Toolfolk" || preset.style === "Breeze") {
    assert.ok(files["spanui/fonts/bricolage-grotesque.woff2"].length > 10000)
    assert.ok(
      files["spanui/fonts/bricolage-grotesque-license.txt"].length > 100
    )
    assert.match(
      strFromU8(files["spanui/theme.css"]),
      /url\("fonts\/bricolage-grotesque.woff2"\)/
    )
  }
  assert.ok(
    files["spanui/icons/wallet.svg"] &&
      files["spanui/icons/LICENSE.txt"] &&
      files["LICENSE.md"]
  )
  for (const name of componentIds)
    assert.ok(
      files["spanui/components/" + name + "." + frameworks[framework].extension]
        ?.length,
      name
    )
  if (framework === "html") {
    assert.match(
      strFromU8(files["index.html"]),
      /spanui\/components\/tabs.html/
    )
    assert.match(
      strFromU8(files["spanui/components/tabs.html"]),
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
const styleTrigger = page.getByRole("button", {
  name: /^Choose style, current style /,
})
const gallery = page.getByRole("dialog", { name: "Choose a style" })
const styleNames = () => gallery.locator(".cr-style-select").allTextContents()
async function checkThemeGuide() {
  const staticPage = await browser.newPage({ javaScriptEnabled: false })
  try {
    await staticPage.goto(base + "/docs/theming")
    assert.ok(await staticPage.locator("#setup").isVisible())
    assert.ok(await staticPage.locator(".theme-previews").isVisible())
  } finally {
    await staticPage.close()
  }
  const guide = page.locator(".guide-article")
  await page.goto(base + "/docs/installation", { waitUntil: "networkidle" })
  await guide.getByRole("link", { name: "Apply a theme" }).click()
  await page.waitForURL(base + "/docs/theming")
  const open = button("All " + styles.length + " styles", guide)
  await open.click()
  assert.deepEqual(await styleNames(), styles)
  assert.equal(
    await gallery.locator(".cr-thumb[inert] .ui-card").count(),
    styles.length
  )
  const links = gallery.getByRole("link")
  assert.deepEqual(
    await links.evaluateAll((items) =>
      items.map((item) => new URL(item.href).searchParams.get("preset"))
    ),
    styles
  )
  await links.first().press("ArrowRight")
  assert.ok(await links.nth(1).evaluate((el) => el === document.activeElement))
  await page.keyboard.press("Escape")
  await gallery.waitFor({ state: "hidden" })
  assert.ok(await open.evaluate((el) => el === document.activeElement))
  await page.setViewportSize({ width: 320, height: 780 })
  assert.equal(
    await guide.locator('input[name="framework"], [role="tab"]').count(),
    0
  )
  assert.doesNotMatch(
    await guide.textContent(),
    /Browse styles by category|components\/button|button from the ZIP/
  )
  const selector = page.getByRole("button", {
    name: /Switch framework, currently/,
  })
  for (const id of frameworkIds) {
    const { label } = frameworks[id]
    await selector.click()
    await page.getByRole("menuitem", { name: label, exact: true }).click()
    await guide
      .getByRole("heading", { name: "3. Apply the theme in " + label })
      .waitFor()
    const tree = await guide.locator(".theme-files pre").innerText()
    assert.ok(tree.startsWith(id === "html" ? "project/" : "src/"))
    assert.ok(tree.includes(themeSetup[id].entry.split("/").pop()))
    assert.match(tree, /spanui\/\n    ├── theme\.css\n    └── fonts\//)
    assert.ok(
      await guide
        .locator(".theme-previews a")
        .evaluateAll(
          (links, fw) =>
            links.every(
              (link) => new URL(link.href).searchParams.get("framework") === fw
            ),
          id
        )
    )
    const snippet = guide.locator(".guide-snippet").first()
    const css =
      id === "angular"
        ? '@import "./spanui/theme.css";'
        : id === "html"
          ? '<link rel="stylesheet" href="./spanui/theme.css">'
          : 'import "./spanui/theme.css"'
    assert.equal(await snippet.locator("code").innerText(), css)
    await button("Copy snippet", snippet).click()
    await page.waitForFunction((text) => window.lastCopy === text, css)
    assert.ok((await guide.innerText()).includes(themeSetup[id].entry))
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      )
    )
  }
  await open.click()
  await gallery.getByRole("searchbox").fill("pixel")
  assert.deepEqual(await styleNames(), ["Pixel"])
  await links.first().click()
  await page.locator('#create-preview[data-style="Pixel"]').waitFor()
  assert.equal(new URL(page.url()).searchParams.get("framework"), "html")
  await page.setViewportSize({ width: 1280, height: 840 })
  console.log(
    "PASS installation link, theme gallery, framework setup, copy and mobile preset links"
  )
}
function backdrop(el) {
  const { backgroundImage, backgroundColor, backgroundSize } =
    getComputedStyle(el)
  return { backgroundImage, backgroundColor, backgroundSize }
}
async function chooseStyle(name) {
  await styleTrigger.click()
  await button(name, gallery).click()
  await gallery.waitFor({ state: "hidden" })
  await page.locator('#create-preview[data-style="' + name + '"]').waitFor()
  assert.equal(
    await styleTrigger.getAttribute("aria-label"),
    "Choose style, current style " + name
  )
  assert.ok(await styleTrigger.evaluate((el) => document.activeElement === el))
}
async function checkGlassMotion() {
  const url = base + "/create?preset=Liquid%20Glass"
  const play = button("Play background animation")
  const pause = button("Pause background animation")
  const state = (el) => getComputedStyle(el).animationPlayState
  const position = (el) => getComputedStyle(el).backgroundPosition
  // This suite starts with reduced motion. Explicit playback is still available.
  await page.goto(url)
  await play.waitFor()
  assert.equal(await preview.evaluate(state), "paused")
  await play.click()
  await pause.waitFor()
  const start = await preview.evaluate(position)
  await page.waitForFunction(
    (start) =>
      getComputedStyle(document.querySelector("#create-preview"))
        .backgroundPosition !== start,
    start
  )
  await pause.click()
  await play.waitFor()
  assert.equal(await preview.evaluate(state), "paused")
  assert.doesNotMatch(themeCSS(decode("Liquid Glass")), /cr-glass-drift/)
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await pause.waitFor()
  await page.goto(url + "&preview=button")
  const frame = page.frameLocator("#create-preview iframe")
  const root = frame.locator("html")
  await pause.waitFor()
  await frame.locator('html[data-glass-motion="running"]').waitFor()
  assert.equal(await root.evaluate(state), "running")
  await pause.click()
  await frame.locator('html[data-glass-motion="paused"]').waitFor()
  assert.equal(await root.evaluate(state), "paused")
  await play.click()
  await page.emulateMedia({ reducedMotion: "reduce" })
  await play.waitFor()
  await page.setViewportSize({ width: 1280, height: 840 })
  await button("Reset theme").click()
  await page.locator('#create-preview[data-style="Default"]').waitFor()
  assert.equal(await page.locator(".cr-motion").count(), 0)
  await frame.locator("html[data-glass-motion]").waitFor({ state: "detached" })
  assert.equal(
    await root.evaluate((el) => getComputedStyle(el).animationName),
    "none"
  )
}
async function checkStyles() {
  assert.equal(await page.locator(".cr-styles .cr-thumb").count(), 0)
  await styleTrigger.click()
  await gallery.waitFor()
  assert.deepEqual(await styleNames(), styles)
  assert.equal(
    await gallery.locator(".cr-thumb[inert] .ui-card").count(),
    styles.length
  )
  assert.equal(await gallery.getByRole("switch").count(), 0)
  assert.equal(
    await button("Default", gallery).getAttribute("aria-pressed"),
    "true"
  )
  const tile = gallery.locator(".cr-thumb").first()
  assert.ok((await tile.boundingBox()).width > 230)
  assert.ok((await tile.boundingBox()).height > 180)
  const backdrops = new Map()
  for (const style of ["Default", "Minimal", "Rounded", "Compact"]) {
    const sample = await gallery
      .locator("#cr-sample-" + style)
      .evaluate(backdrop)
    assert.notEqual(sample.backgroundImage, "none")
    backdrops.set(style, sample)
    assert.doesNotMatch(themeCSS(decode(style)), /gradient\(/)
  }
  assert.equal(
    new Set([...backdrops.values()].map((b) => b.backgroundImage)).size,
    4
  )
  for (const style of styles) {
    const preset = decode(style)
    assert.equal(preset.style, style)
    assert.deepEqual(decode(encode(preset)), preset)
    assert.deepEqual(changeStyle(initial, style), preset)
    const css = themeCSS(preset, "#sample")
    assert.match(css, /--card-space:/)
    assert.match(css, /--button-height:/)
    assert.doesNotMatch(css, /undefined|:root|#create-preview/)
  }
  assert.equal(
    encode(initial),
    "Default.Neutral.Neutral.Auto.Geist.Lucide.Medium.System"
  )
  assert.doesNotMatch(
    themeCSS(initial),
    /--panel-border|--terminal-grid|--ink-edge/
  )
  assert.doesNotMatch(themeCSS(decode("Sketch")), /--terminal-grid/)
  assert.doesNotMatch(themeCSS(decode("Terminal")), /--ink-edge/)
  const search = page.getByRole("searchbox", { name: "Search styles" })
  await search.fill("GAME")
  assert.deepEqual(await styleNames(), [
    "Adventure",
    "Fantasy",
    "Racing",
    "Pixel",
    "Woodland",
    "Hologram",
    "Gummy",
  ])
  await search.fill("paper")
  assert.deepEqual(await styleNames(), ["Origami", "Ticket", "Toolfolk"])
  await search.fill("audio")
  assert.deepEqual(await styleNames(), ["Studio"])
  await search.fill("pricekit")
  assert.deepEqual(await styleNames(), ["Breeze"])
  await search.fill("no matches")
  await page.getByText("No matching styles").waitFor()
  await search.fill("")
  await button("Default", gallery).press("ArrowRight")
  assert.ok(
    await button("Minimal", gallery).evaluate(
      (el) => document.activeElement === el
    )
  )
  await page.keyboard.press("Escape")
  await gallery.waitFor({ state: "hidden" })
  assert.equal(await preview.getAttribute("data-style"), "Default")
  for (const [style, expected] of backdrops) {
    if (style !== "Default") await chooseStyle(style)
    assert.deepEqual(await preview.evaluate(backdrop), expected, style)
    assert.deepEqual(
      await page.locator("#cr-current-style").evaluate(backdrop),
      expected,
      style
    )
  }
  await button("Reset theme").click()
  assert.match(
    themeCSS(decode("Rounded.Neutral.Neutral.Auto.Geist.Lucide.None.Light")),
    /--btn-radius: var\(--radius\)/
  )
  const styleCases = [
    ["Terminal", "Geist Mono", "Dark", "10px", "react"],
    ["Sketch", "Playpen Sans", "Light", "13px", "vue"],
    ["Brutalist", "Inter", "Light", "16px", "html"],
    ["Editorial", "Fraunces", "Light", "3px", "react"],
    ["Adventure", "Fredoka", "Light", "16px", "html"],
    ["Fantasy", "Cinzel", "Dark", "10px", "vue"],
    ["Racing", "Exo 2", "Dark", "14px", "react"],
    ["Risograph", "Inter", "Light", "12px", "vue"],
    ["Bauhaus", "Figtree", "Light", "14px", "react"],
    ["Comic", "Playpen Sans", "Light", "14px", "html"],
    ["Pixel", "Pixelify Sans", "Light", "16px", "vue"],
    ["Origami", "Fraunces", "Light", "10px", "html"],
    ["Studio", "Geist Mono", "Dark", "14px", "react"],
    ["Aqua", "Inter", "Light", "14px", "vue"],
    ["Ticket", "Geist Mono", "Light", "12px", "html"],
    ["Woodland", "Fraunces", "Light", "14px", "react"],
    ["Hologram", "Exo 2", "Dark", "14px", "vue"],
    ["Gummy", "Fredoka", "Light", "17px", "html"],
    ["Leather", "Fraunces", "Dark", "10px", "react"],
    ["Liquid Glass", "Geist", "Light", "10px", "react"],
    ["Toolfolk", "DM Sans", "Light", "12px", "react"],
    ["Breeze", "DM Sans", "Light", "10px", "react"],
  ]
  for (const [style, font, mode, height, framework] of styleCases) {
    const preset = decode(style)
    assert.equal(preset.font, font)
    assert.equal(preset.mode, mode)
    await chooseStyle(style)
    assert.equal(new URL(page.url()).searchParams.get("preset"), encode(preset))
    assert.equal(
      await preview
        .locator(".ui-progress")
        .first()
        .evaluate((el) => getComputedStyle(el).height),
      height
    )
    assert.ok(
      await preview.evaluate(async (el, font) => {
        const family = getComputedStyle(el).fontFamily
        return (
          family.includes(font) &&
          (await document.fonts.load('14px "' + font + '"')).length > 0
        )
      }, font)
    )
    if (style === "Breeze") {
      const report = button("View report", preview)
      const appearance = (el) => {
        const s = getComputedStyle(el)
        return [s.backgroundColor, s.color, s.height, s.borderRadius, s.boxShadow, s.transform]
      }
      await page.mouse.move(0, 0)
      const [fill, ink, height, radius, shadow] = await report.evaluate(appearance)
      assert.equal(fill, "rgb(253, 91, 54)")
      assert.equal(ink, "rgb(255, 255, 255)")
      assert.equal(height, "42px")
      assert.equal(radius, "9px")
      assert.match(shadow, /inset/)
      assert.match(shadow, /0px 2px 3px/)
      await report.hover()
      assert.notEqual((await report.evaluate(appearance))[0], fill)
      await page.mouse.down()
      assert.equal((await report.evaluate(appearance))[5], "matrix(1, 0, 0, 1, 0, 1)")
      await page.mouse.move(0, 0)
      await page.mouse.up()
      assert.doesNotMatch(themeCSS({ ...preset, font: "System" }), /DM Sans|Bricolage/)
      assert.match(themeCSS({ ...preset, primary: "#fff000" }), /--primary-foreground: light-dark\(#000000, #000000\)/)
    }
    if (style === "Toolfolk") {
      const title = preview.getByRole("heading", { name: "Payout settings" })
      assert.ok(
        await title.evaluate(async (el) => {
          const css = getComputedStyle(el)
          return (
            css.fontFamily.includes("Bricolage Grotesque") &&
            css.fontWeight === "800" &&
            (await document.fonts.load('800 22px "Bricolage Grotesque"'))
              .length > 0
          )
        })
      )
      assert.equal(
        (await preview.evaluate(backdrop)).backgroundColor,
        "rgb(255, 250, 240)"
      )
      assert.equal(
        (await button("View report").evaluate(backdrop)).backgroundColor,
        "rgb(255, 96, 31)"
      )
      const slider = preview.getByRole("slider")
      await slider.press("Home")
      assert.equal(await slider.inputValue(), "50")
      assert.equal(
        await slider.evaluate((el) => getComputedStyle(el).outlineColor),
        "rgb(9, 95, 191)"
      )
      assert.doesNotMatch(
        themeCSS({ ...preset, font: "System" }),
        /DM Sans|Bricolage/
      )
    }
    await page.locator(".cr-code").click()
    for (const id of ["Toolfolk", "Breeze"].includes(style) ? frameworkIds : [framework]) {
      await modal
        .getByRole("radio", { name: frameworks[id].label, exact: true })
        .check()
      await button("Copy CSS", modal).click()
      assert.equal(await page.evaluate(() => window.lastCopy), themeCSS(preset))
      if (id === "react" || id === "vue") {
        const option = modal.getByRole("checkbox", { name: /Include layouts/ })
        assert.equal(await option.isChecked(), true)
        await option.uncheck()
        await checkZip(id, preset)
        await option.check()
      } else await checkZip(id, preset)
    }
    await button("Close", modal).click()
  }
  await button("Reset theme").click()
  await styleTrigger.press("ArrowRight")
  await page.locator('#create-preview[data-style="Minimal"]').waitFor()
  await button("Reset theme").click()
}
try {
  assert.deepEqual(decode(encode(initial)), initial)
  assert.deepEqual(decode("bad.foo.#ffGG00.red;}.x.url().17.Blue"), initial)
  assert.equal(
    changeStyle({ ...initial, primary: "#123456" }, "Terminal").primary,
    "#123456"
  )
  await checkThemeGuide()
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
  await checkStyles()
  await chooseStyle("Rounded")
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
  // Escape in a hex field reverts its edit. Toggle the swatch to close the panel.
  await button("Custom primary color").click()
  await colorField.waitFor({ state: "hidden" })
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
    const option = modal.getByRole("checkbox", { name: /Include layouts/ })
    if (id === "react" || id === "vue") {
      assert.equal(await option.isChecked(), true)
      const ready = page.waitForEvent("download")
      await button("Download ZIP", modal).click()
      const files = unzipSync(await readFile(await (await ready).path()))
      const ext = frameworks[id].extension
      for (const slug of layoutIds)
        assert.ok(files["spanui/layouts/" + slug + "." + ext])
      for (const slug of componentIds)
        assert.ok(files["spanui/components/" + slug + "." + ext])
      assert.ok(files["spanui/icons.ts"])
      assert.ok(files["spanui/theme.css"] && files["spanui/icons/wallet.svg"])
      assert.equal(
        Object.keys(files).filter((path) => path.endsWith("/card." + ext))
          .length,
        1
      )
      assert.match(
        strFromU8(files["spanui/layouts/metric-card." + ext]),
        /\.\.\/components\/card/
      )
      assert.match(strFromU8(files["README.md"]), /spanui\/layouts\/grid/)
      await option.uncheck()
    } else assert.equal(await option.count(), 0)
    await checkZip(id, decode(expected))
    if (id === "react" || id === "vue") await option.check()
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
    // Frameworks can render tabs before the frame's load handler applies the theme.
    await frame.locator("style#create-theme").waitFor({ state: "attached" })
    await frame.getByRole("tab").first().press("ArrowRight")
    assert.deepEqual(
      await frame.locator("html").evaluate(backdrop),
      await preview.evaluate(backdrop),
      label
    )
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
  await chooseStyle("Sketch")
  await choose("Appearance", "Light")
  await button("Done").click()
  assert.ok(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        document.querySelector("#create-preview").scrollWidth <=
          document.querySelector("#create-preview").clientWidth
    )
  )
  for (const framework of ["react", "vue"]) {
    const show = async (demo) => {
      await page.goto(
        base + `/create?preset=Breeze&preview=${demo}&framework=${framework}`
      )
      const frame = page.frameLocator("#create-preview iframe")
      await frame.locator("style#create-theme").waitFor({ state: "attached" })
      return frame
    }
    const table = await show("data-table")
    await table.locator("th button").first().click()
    await table.locator('th[aria-sort="ascending"]').waitFor()
    const row = table.locator("tbody tr:visible").first()
    const box = row.locator(".ui-checkbox")
    await box.check()
    await page.mouse.move(0, 0)
    assert.equal(await box.evaluate((el) => el.offsetWidth), 18)
    assert.equal(
      await table
        .locator(".ui-table")
        .evaluate((el) => getComputedStyle(el).borderRadius),
      "14px"
    )
    const background = (el) => getComputedStyle(el).backgroundColor
    const selected = await row.evaluate(background)
    await box.uncheck()
    await page.mouse.move(0, 0)
    assert.notEqual(await row.evaluate(background), selected)

    const calendar = await show("calendar")
    const day = calendar.locator('[data-days] button[aria-pressed="true"]')
    await day.waitFor()
    const original = await day.textContent()
    await day.press("ArrowRight")
    await calendar.locator("[data-days] button:focus").press("Enter")
    assert.notEqual(await day.textContent(), original)
    assert.equal(await day.evaluate((el) => el.offsetHeight), 32)
    assert.equal(
      await day.evaluate((el) => getComputedStyle(el).borderColor),
      "rgb(253, 91, 54)"
    )

    const sidebar = await show("sidebar")
    const nav = sidebar.locator(".ui-sidebar nav")
    assert.ok(await nav.evaluate((el) => el.scrollHeight <= el.clientHeight))
    await sidebar.locator(".ui-sidebar [data-trigger]").click()
    await sidebar.locator('.ui-sidebar[data-collapsed="true"]').waitFor()

    const dialog = await show("dialog")
    await button("Open Dialog", dialog).click()
    const panel = dialog.locator(".ui-dialog-panel[open]")
    await panel.waitFor()
    assert.ok(
      await panel.evaluate((el) => {
        const footer = el.querySelector("footer")
        return footer.offsetWidth === el.clientWidth && el.scrollWidth === el.clientWidth
      })
    )
    await page.keyboard.press("Escape")
    await panel.waitFor({ state: "hidden" })
  }
  for (const framework of frameworkIds) {
    await page.goto(
      base + "/create?preset=Comic&preview=button-group&framework=" + framework,
      { waitUntil: "networkidle" }
    )
    const frame = page.frameLocator("#create-preview iframe")
    await frame.locator("style#create-theme").waitFor({ state: "attached" })
    // React and Vue use a split button. The other demos omit data-size.
    const buttons = frame.locator(".ui-button-group > button")
    await buttons.first().waitFor()
    const sizes = await buttons.evaluateAll((items) =>
      items.map((item) => ({
        height: item.offsetHeight,
        square:
          item.dataset.size !== "icon" ||
          item.offsetHeight === item.offsetWidth,
      }))
    )
    assert.ok(sizes.length >= 2)
    assert.ok(
      sizes.every(({ height, square }) => height === 38 && square),
      framework + " Comic button group"
    )
  }
  for (const framework of frameworkIds) {
    await page.goto(
      base + "/create?preset=Terminal&preview=progress&framework=" + framework,
      { waitUntil: "networkidle" }
    )
    const frame = page.frameLocator(
      '#create-preview iframe[title="' +
        frameworks[framework].label +
        ' progress preview"]'
    )
    const bar = frame.locator(".ui-progress").first()
    assert.equal(
      await bar.evaluate((el) => getComputedStyle(el).height),
      "10px"
    )
    assert.match(
      await bar.evaluate((el) => getComputedStyle(el).maskImage),
      /repeating-linear-gradient/
    )
  }
  await checkGlassMotion()
  assert.deepEqual(errors, [])
  console.log(
    "PASS Create dashboard, shared presets, component previews and mobile settings"
  )
} finally {
  await browser.close()
}
