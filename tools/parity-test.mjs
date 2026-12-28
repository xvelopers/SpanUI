import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { chromium } from "playwright-core"
import { componentIds } from "../components/catalog.ts"
import { frameworkIds } from "../components/frameworks.ts"
import { useStandaloneScripts } from "./block-exports-test.mjs"

const base =
  (process.env.PREVIEW_URL || "http://127.0.0.1:4000") + "/standalone/"
const browser = await chromium.launch({ channel: "chrome" })
const errors = []
const sizes = [320, 768]
const schemes = ["light", "dark"]

// Compare actual computed styles only for controls demonstrated in the same
// state. Other demos deliberately use different data, variants and wrappers.
const matched = [
  "accordion",
  "badge",
  "button",
  "checkbox",
  "color-picker",
  "dialog",
  "dropdown-menu-trigger",
  "input",
  "radio-group",
  "segmented-control",
  "select",
  "slider",
  "switch",
  "tabs",
  "toggle",
]

// Run inside the browser so all previews load in the same environment.
async function inspectBatch({
  examples,
  frameworkIds,
  sizes,
  matched,
  colorScheme,
}) {
  // Vue and Svelte guard native light-dark() against build-time rewriting.
  // Compare every nested rule only when that exact guard is active.
  const normalize = (sheet) =>
    Array.from(sheet.cssRules).flatMap((rule) =>
      rule.type === CSSRule.SUPPORTS_RULE &&
      rule.conditionText === "(color: light-dark(black, white))" &&
      CSS.supports(rule.conditionText)
        ? normalize(rule)
        : [rule.cssText.replace(/\s+/g, " ")]
    )
  const nextFrame = () =>
    new Promise((resolve) => requestAnimationFrame(resolve))
  async function inspect(id, fw, expected) {
    const frame = document.createElement("iframe")
    frame.width = sizes[0]
    frame.height = "560"
    frame.src = fw + "-" + id + ".html"
    const loaded = new Promise((resolve) => {
      frame.onload = resolve
    })
    document.body.append(frame)
    await loaded
    await nextFrame()
    const doc = frame.contentDocument
    // React may commit after the iframe load event on busy runners.
    const deadline = performance.now() + 2000
    while (!doc.querySelector(".ui-" + id) && performance.now() < deadline) {
      await nextFrame()
    }
    await doc.fonts.ready
    const el = doc.querySelector(".ui-" + id)
    const failures = []
    const styles = []
    const actual = new Set(Array.from(doc.styleSheets).flatMap(normalize))
    if (!el) failures.push("Missing component")
    if (!expected.length || expected.some((rule) => !actual.has(rule)))
      failures.push("Missing shared CSS")
    if (
      doc.documentElement.classList.contains("dark") !==
      (colorScheme === "dark")
    )
      failures.push("Incorrect scheme")
    for (const width of sizes) {
      frame.width = width
      await nextFrame()
      if (doc.documentElement.scrollWidth > width + 1)
        failures.push("Overflow at " + width)
      if (!el) continue
      if (
        id === "bubble" &&
        frame.contentWindow.getComputedStyle(el).maxWidth !== "80%"
      )
        failures.push("Bubble width overridden")
      if (!el.getClientRects().length && !el.closest("[popover]"))
        failures.push("Hidden at " + width)
      if (matched.includes(id)) {
        const style = frame.contentWindow.getComputedStyle(el)
        const properties = [
          "backgroundColor",
          "color",
          "borderRadius",
          "borderWidth",
          "fontSize",
          "fontWeight",
          "lineHeight",
          "padding",
          "gap",
        ]
        styles.push(
          Object.fromEntries(properties.map((key) => [key, style[key]]))
        )
      }
    }
    frame.remove()

    return { fw, id, styles, failures }
  }

  return Promise.all(
    examples.flatMap(({ id, css }) => {
      // Compare parsed rules so bundler whitespace doesn't affect the result.
      const sheet = new CSSStyleSheet()
      sheet.replaceSync(css)
      const expected = normalize(sheet)
      return frameworkIds.map((fw) => inspect(id, fw, expected))
    })
  )
}

async function checkPreviews(page) {
  await page.goto(base + "html-button.html")
  await page.evaluate(() => document.body.replaceChildren())
  for (let i = 0; i < componentIds.length; i += 4) {
    const examples = await Promise.all(
      componentIds.slice(i, i + 4).map(async (id) => ({
        id,
        css: await readFile(
          new URL("../components/styles/" + id + ".css", import.meta.url),
          "utf8"
        ),
      }))
    )
    for (const colorScheme of schemes) {
      await page.emulateMedia({ colorScheme })
      const results = await page.evaluate(inspectBatch, {
        examples,
        frameworkIds,
        sizes,
        matched,
        colorScheme,
      })
      for (const { fw, id, styles, failures } of results) {
        const label = [fw, id, colorScheme].join(" ")
        assert.deepEqual(failures, [], label + " " + failures.join(", "))
        const reference = results.find((item) => item.id === id)
        assert.deepEqual(
          styles,
          reference.styles,
          label + " vs " + reference.fw
        )
      }
    }
  }
  console.log(
    "PASS",
    componentIds.length * frameworkIds.length * schemes.length * sizes.length,
    "preview layouts and shared CSS,",
    matched.length,
    "matched control styles across",
    frameworkIds.join(", ")
  )
}

async function checkControls(page, fw) {
  async function visit(id) {
    const path = fw + "-" + id + ".html"
    const response = await page.goto(base + path)
    assert.equal(response.status(), 200, path)
    const control = page.locator(".ui-" + id).first()
    await control.waitFor()
    return control
  }

  const press = (key) => page.keyboard.press(key)
  const focused = (locator) =>
    locator.evaluate((el) => el === document.activeElement)
  const tabs = await visit("tabs")
  const tab = tabs.getByRole("tab")
  await tab.first().press("ArrowRight")
  assert.ok(await focused(tab.nth(1)))
  assert.equal(await tab.nth(1).getAttribute("aria-selected"), "true")
  assert.equal(
    await tabs.getByRole("tabpanel").getAttribute("id"),
    await tab.nth(1).getAttribute("aria-controls")
  )
  await press("Home")
  assert.ok(await focused(tab.first()))

  const range = await visit("segmented-control")
  const week = range.getByRole("radio", { name: "Week" })
  assert.ok(await week.isChecked())
  await week.press("ArrowRight")
  assert.ok(await range.getByRole("radio", { name: "Month" }).isChecked())
  assert.equal(await range.locator(":checked").count(), 1)

  const slider = await visit("slider")
  assert.equal(await slider.inputValue(), "75")
  await slider.press("End")
  assert.equal(await slider.inputValue(), "100")
  assert.equal(
    await slider.evaluate((el) => el.style.getPropertyValue("--fill")),
    "100%"
  )

  for (const id of ["checkbox", "switch"]) {
    const field = await visit(id)
    assert.equal(await field.isChecked(), false)
    await field.press("Space")
    assert.ok(await field.isChecked())
  }
  const toggle = await visit("toggle")
  await toggle.press("Space")
  // Zoneless Angular commits signal changes on the next render.
  await toggle.and(page.locator('[aria-pressed="true"]')).waitFor()
  await toggle.press("Space")
  await toggle.and(page.locator('[aria-pressed="false"]')).waitFor()
  const group = await visit("toggle-group")
  const buttons = group.getByRole("button")
  await buttons.first().press("Space")
  await press("ArrowRight")
  assert.ok(await focused(buttons.nth(1)))
  await press("Space")
  assert.equal(await group.locator("[aria-pressed=true]").count(), 2)

  const otp = await visit("input-otp")
  await otp.locator("input").fill("a01-23456")
  assert.equal(await otp.locator("input").inputValue(), "012345")
  assert.equal(
    (await otp.locator("span[data-active]").allTextContents()).join(""),
    "012345"
  )

  const accordion = await visit("accordion")
  await accordion.locator("summary").nth(1).press("Enter")
  assert.equal(await accordion.locator("details[open]").count(), 1)
  assert.ok(
    await accordion
      .locator("details")
      .nth(1)
      .evaluate((el) => el.open)
  )

  const select = await visit("select")
  await select.press("ArrowDown")
  await page.getByRole("listbox").waitFor()
  await press("End")
  await press("Enter")
  await page.getByRole("listbox").waitFor({ state: "hidden" })
  assert.equal((await select.innerText()).trim(), "Pineapple")
  assert.ok(await focused(select))

  for (const id of ["dialog", "drawer", "sheet", "alert-dialog"]) {
    const trigger = await visit(id)
    await trigger.press("Enter")
    const panel = page.locator("dialog[open]")
    await panel.waitFor()
    assert.ok(await panel.evaluate((el) => el.contains(document.activeElement)))
    await press("Escape")
    await panel.waitFor({ state: "hidden" })
    assert.ok(await focused(trigger), id + " focus restoration")
  }

  const menu = await visit("dropdown-menu")
  await menu.press("ArrowDown")
  const sub = page
    .getByRole("menuitem")
    .and(page.locator('[aria-haspopup="menu"]'))
    .first()
  await sub.waitFor()
  await sub.press("ArrowRight")
  const nested = page.locator(".ui-dropdown-menu-sub-content:popover-open")
  await nested.waitFor()
  assert.ok(await nested.evaluate((el) => el.contains(document.activeElement)))
  await press("Escape")
  assert.ok(await focused(sub))
  await press("Escape")
  await page
    .locator('[role="menu"]:popover-open')
    .waitFor({ state: "detached" })
  assert.ok(await focused(menu))

  // The host can wrap the trigger or the popup in a composed submenu.
  for (const id of ["dropdown-menu-sub-content", "dropdown-menu-sub-trigger"]) {
    await page.goto(base + fw + "-" + id + ".html")
    await page.locator(".ui-dropdown-menu-trigger").first().click()
    const trigger = page.locator(".ui-dropdown-menu-sub-trigger").first()
    await trigger.press("ArrowRight")
    await nested.waitFor()
    await press("Escape")
    assert.ok(await focused(trigger), fw + " " + id + " focus restoration")
  }
  console.log(
    "PASS",
    fw,
    "keyboard, selection, input, overlays and focus restoration"
  )
}

async function checkTouch(page, fw) {
  const visit = (id) => page.goto(base + fw + "-" + id + ".html")
  await visit("segmented-control")
  await page.getByText("Day", { exact: true }).tap()
  assert.ok(await page.getByRole("radio", { name: "Day" }).isChecked())

  await visit("select")
  const field = page.getByRole("combobox", { name: "Fruit" })
  await field.tap()
  await page.getByRole("option", { name: "Banana" }).tap()
  assert.equal((await field.innerText()).trim(), "Banana")
  await page.getByRole("listbox").waitFor({ state: "hidden" })

  await visit("dialog")
  const trigger = page.locator(".ui-dialog").first()
  await trigger.tap()
  const dialog = page.getByRole("dialog")
  await dialog.getByRole("button", { name: "Cancel" }).tap()
  await dialog.waitFor({ state: "hidden" })
  assert.ok(await trigger.evaluate((el) => document.activeElement === el))
  console.log("PASS", fw, "touch in dark mode at 390px")
}

async function createPage(options) {
  const page = await browser.newPage({ reducedMotion: "reduce", ...options })
  page.on("pageerror", (error) => errors.push(error.message))
  await useStandaloneScripts(page)
  page.setDefaultTimeout(7500)
  page.setDefaultNavigationTimeout(30000)
  return page
}

try {
  const desktop = await createPage({ viewport: { width: 1280, height: 840 } })
  const mobile = await createPage({
    viewport: { width: 390, height: 840 },
    isMobile: true,
    hasTouch: true,
    colorScheme: "dark",
  })
  for (const fw of frameworkIds) {
    await checkControls(desktop, fw)
    await checkTouch(mobile, fw)
  }
  await checkPreviews(desktop)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
