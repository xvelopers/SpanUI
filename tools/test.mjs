import { checkColorPicker } from "./check-color-picker.mjs"
import assert from "node:assert/strict"
import { once } from "node:events"
import { readFile } from "node:fs/promises"
import { createServer } from "node:http"
import { extname } from "node:path"
import { chromium } from "playwright-core"

const folder = new URL("../public/standalone/", import.meta.url)
const scripts = process.argv.includes("--standalone")
  ? new URL("./fixtures/single-dist/", import.meta.url)
  : folder
const { converted } = JSON.parse(await readFile(new URL("index.json", folder)))
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
}
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname.slice(1)
  try {
    if (!/^[a-zA-Z0-9._-]+$/.test(path) || !types[extname(path)]) throw Error()
    const file = await readFile(
      new URL(path, path.endsWith(".js") ? scripts : folder)
    )
    res.writeHead(200, { "Content-Type": types[extname(path)] })
    res.end(file)
  } catch {
    res.writeHead(404)
    res.end()
  }
})
server.listen(0, "127.0.0.1")
await once(server, "listening")
const base = "http://127.0.0.1:" + server.address().port
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
const errors = []
const page = await browser.newPage({ viewport: { width: 640, height: 288 } })
page.setDefaultTimeout(4000)
page.on("pageerror", (err) => errors.push(err.message))
page.on("requestfailed", (req) =>
  errors.push(req.url() + " " + req.failure()?.errorText)
)
await page.route("**/*", (route) =>
  route
    .request()
    .url()
    .startsWith(base + "/")
    ? route.continue()
    : route.abort()
)

async function waitForFonts() {
  await page.evaluate(async () => {
    await document.fonts.load("14px Geist")
    await document.fonts.ready
  })
}

// Finish the font request before a short example navigates to the next page.
function examplesFor(el) {
  const prefix = page.url().replace(/\.html$/, "")
  return async (suffix) => {
    await page.goto(prefix + "--" + suffix + ".html")
    await el.waitFor()
    await waitForFonts()
  }
}

const checks = {
  async "number-field"(el) {
    const input = el.getByRole("spinbutton")
    await input.press("ArrowUp")
    assert.equal(await input.inputValue(), "19")
    await input.fill("-7")
    await input.press("Enter")
    assert.equal(await input.inputValue(), "0")
    assert.ok(await el.getByRole("button", { name: "Decrease" }).isDisabled())
    await el.getByRole("button", { name: "Increase" }).click()
    assert.equal(await input.inputValue(), "1")
  },
  async "tags-input"(el) {
    const input = el.getByRole("textbox")
    for (const tag of ["Cherry", "apple"]) {
      await input.fill(tag)
      await input.press("Enter")
    }
    assert.equal(await el.getByRole("button").count(), 3)
    await input.press("Backspace")
    await el.getByRole("button", { name: "Remove Apple" }).click()
    assert.equal(await el.getByRole("button").count(), 1)
  },
  async stepper(el) {
    const steps = el.getByRole("button")
    await steps.first().press("ArrowRight")
    await page.keyboard.press("Enter")
    assert.equal(await steps.nth(1).getAttribute("aria-current"), "step")
    await steps.nth(1).press("End")
    await page.keyboard.press("Space")
    assert.equal(await el.locator("[data-done=true]").count(), 3)
  },
  async "range-calendar"(el) {
    const first = el.locator("table").first()
    const day = first.locator("[data-day$='-11']:enabled")
    await day.click()
    await day.press("ArrowLeft")
    await first.locator("[data-day$='-10']:focus").waitFor()
    await page.keyboard.press("Enter")
    assert.equal(await el.locator("[aria-selected=true]").count(), 2)
    const title = await el.locator("header").innerText()
    await el.getByRole("button", { name: "Next month" }).click()
    assert.notEqual(await el.locator("header").innerText(), title)
  },
  async sonner(el) {
    const trigger = el.getByRole("button", { name: "Show Toast" })
    await trigger.click()
    await el.getByRole("button", { name: "Undo" }).click()
    const cards = el.getByRole("status")
    assert.equal(await cards.count(), 0)
    await page.mouse.move(2, 2)
    for (let i = 0; i < 3; i++) await trigger.click()
    assert.equal(await cards.count(), 3)
    await el.locator("[data-behind]").first().waitFor()
    await el.evaluate(async (node) => {
      await Promise.all(
        node
          .getAnimations({ subtree: true })
          .map((a) => a.finished.catch(() => {}))
      )
    })
    const front = cards.last()
    const box = await front.boundingBox()
    assert.equal(box.width, 356)
    assert.equal(box.y, 24)
    assert.ok((await cards.first().boundingBox()).width < box.width - 30)
    await front.hover()
    await el.locator("[data-expanded]").waitFor()
    await front.press("Escape")
    assert.equal(await cards.count(), 2)
    await cards.last().getByRole("button", { name: "Dismiss" }).press("Enter")
    assert.equal(await cards.count(), 1)
  },
  async avatar() {
    const images = page.locator(".ui-avatar img")
    assert.equal(await images.count(), 5)
    await images.evaluateAll((nodes) =>
      Promise.all(nodes.map((img) => img.decode()))
    )
  },
  async "dropdown-menu-trigger"(el) {
    await el.press("ArrowDown")
    const panel = page.getByRole("menu")
    await panel.waitFor()
    assert.equal(
      await el.getAttribute("aria-controls"),
      await panel.getAttribute("id")
    )
    assert.equal(await el.getAttribute("aria-expanded"), "true")
    await page.keyboard.press("Escape")
    await panel.waitFor({ state: "hidden" })
    assert.equal(await el.getAttribute("aria-expanded"), "false")
  },
  async "dropdown-menu-item"(el) {
    assert.equal(await el.getAttribute("role"), "menuitem")
    assert.equal(await el.getAttribute("type"), "button")
    assert.ok(await page.getByRole("menuitem", { name: "Delete" }).isDisabled())
    await el.click()
    await page.getByRole("menu").waitFor({ state: "hidden" })
  },
  async card(el) {
    assert.equal(await el.locator("input").count(), 2)
    assert.equal(await el.locator("footer button").count(), 2)
  },
  async "code-block"(el) {
    assert.equal(await el.locator("code > span").count(), 13)
    const wrap = el.getByRole("button", { name: "Wrap text" })
    await wrap.click()
    assert.equal(await wrap.getAttribute("aria-pressed"), "true")
  },
  async "message-scroller"(el) {
    await page.getByRole("button", { name: "Send message" }).click()
    assert.equal(await el.locator(":scope > p").count(), 2)
    await page.getByRole("button", { name: "Reset chat" }).click()
    assert.ok(await el.getByText("Morning, Alex!").isVisible())
  },
  async sidebar(el) {
    await el.getByRole("button", { name: "Toggle sidebar" }).click()
    assert.equal(await el.getAttribute("data-collapsed"), "true")
    await page.keyboard.press("Control+b")
    assert.equal(await el.getAttribute("data-collapsed"), "false")
  },
  async table(el) {
    assert.equal(await el.locator("tbody tr").count(), 7)
    const amount = (text) => Number(text.replace(/[^\d.]/g, ""))
    const cells = await el.locator("tbody tr td:last-child").allTextContents()
    assert.equal(
      cells.map(amount).reduce((a, b) => a + b, 0),
      amount(await el.locator("tfoot td:last-child").innerText())
    )
  },
  async attachment() {
    const cards = page.locator(".ui-attachment")
    assert.equal(await cards.count(), 5)
    const sizes = await cards.evaluateAll((items) =>
      items.map((el) => {
        const { width, height } = el.getBoundingClientRect()
        return [width, height]
      })
    )
    assert.deepEqual(sizes, [
      [120, 163.5],
      [120, 163.5],
      [120, 163.5],
      [384, 58],
      [384, 58],
    ])
    assert.equal(await page.locator("img").count(), 3)
    await page
      .locator("img")
      .evaluateAll((images) =>
        Promise.all(images.map((image) => image.decode()))
      )
    await page.getByRole("button", { name: "Cancel upload" }).click()
    await page
      .getByRole("button", { name: "Remove message-renderer.tsx" })
      .click()
    assert.equal(await cards.count(), 3)
  },
  async "data-table"(el) {
    assert.equal(await el.locator(".ui-checkbox").count(), 9)
    assert.equal(await el.locator(".ui-table").count(), 1)
    assert.equal(await el.locator(".ui-input").count(), 1)
    assert.ok((await el.locator("footer .ui-button").count()) === 2)
    const columns = el.locator("summary")
    await columns.click()
    const amount = el.getByRole("checkbox", { name: "Amount" })
    const header = el.locator("thead").getByText("Amount", { exact: true })
    await amount.uncheck()
    assert.equal(await header.isVisible(), false)
    await amount.check()
    assert.equal(await header.isVisible(), true)
    await columns.click()
    const first = el.locator("tbody .ui-checkbox").first()
    await first.check()
    assert.ok(
      await el.locator("thead input").evaluate((node) => node.indeterminate)
    )
    await first.uncheck()
    assert.equal(await el.locator("tbody tr:visible").count(), 5)
    assert.ok(await el.locator("[data-next]").isDisabled())
    await el.getByRole("button", { name: "Email" }).click()
    assert.match(await el.locator("tbody tr").first().innerText(), /abe45/)
    await el.getByRole("searchbox").fill("ken99")
    assert.equal(await el.locator("tbody tr:visible").count(), 1)
    await el.locator("thead input").check()
    assert.ok(await el.locator("tbody tr:visible input").isChecked())
  },
  async chart(el) {
    await el.locator("g").first().focus()
    assert.match(await el.locator("output").innerText(), /222/)
    await page.getByRole("button", { name: /Mobile/ }).click()
    const mobile = page.locator(".ui-chart:visible")
    await mobile.locator("g").first().focus()
    assert.match(await mobile.locator("output").innerText(), /150/)
  },
  async questionnaire(el) {
    await el.locator("input").first().check()
    for (let i = 0; i < 3; i++) await el.locator("[data-next]").click()
    assert.equal(await el.locator("output").innerText(), "Completed")
  },
  async calendar(el) {
    for (const [name, value] of [["Year", "2026"], ["Month", "5"]]) {
      const trigger = el.getByRole("combobox", { name })
      await trigger.click()
      await el.getByRole("listbox").locator(`[data-value="${value}"]`).click()
      assert.equal(await trigger.getAttribute("aria-expanded"), "false")
      assert.ok(await trigger.evaluate((node) => node === document.activeElement))
    }
    await el.getByRole("button", { name: "Next month" }).click()
    await el.locator("[data-outside=false]").first().click()
    assert.equal(await el.locator("input").inputValue(), "2026-07-01")
  },
  async "date-picker"(el) {
    await el.locator("[data-trigger]").click()
    await el.locator("[aria-current=date]").click()
    assert.match(await el.locator("input").inputValue(), /^\d{4}-\d{2}-\d{2}$/)

    await examplesFor(el)("time")
    const clock = page.getByRole("button", { name: "Choose time" })
    const panel = page.getByRole("dialog", { name: "Choose time" })
    await clock.click()
    await panel.getByRole("button", { name: "31", exact: true }).click()
    await panel.getByRole("button", { name: "PM", exact: true }).click()
    const active = panel.locator('[aria-pressed="true"]')
    assert.deepEqual(await active.allTextContents(), ["09", "31", "PM"])
    const highlight = await clock.evaluate((node) => getComputedStyle(node).backgroundColor)
    assert.ok(await active.evaluateAll((nodes, color) =>
      nodes.every((node) => getComputedStyle(node).backgroundColor === color), highlight))
    await panel.getByRole("button", { name: "Done" }).click()
    assert.equal(await page.locator('input[type="time"]').inputValue(), "21:31")
  },
  async tabs(el) {
    await el.getByRole("tab").first().press("ArrowRight")
    assert.match(await el.getByRole("tabpanel").innerText(), /Analytics/)
  },
  async "toggle-group"(el) {
    await el.getByRole("button").first().click()
    assert.equal(await el.locator("[aria-pressed=true]").count(), 1)
  },
  async slider(el) {
    await el.press("ArrowRight")
    assert.equal(await el.inputValue(), "76")
  },
  async "input-otp"(el) {
    await el.locator("input").fill("654321")
    assert.equal(await el.textContent(), "654321")
    await el.locator("input").fill("")
    await page.keyboard.insertText("123 456")
    assert.equal(await el.textContent(), "123456")
    assert.equal(await el.locator("input").inputValue(), "123456")
  },
  async resizable(el) {
    const handle = el.getByRole("separator", { name: "Resize columns" })
    await handle.press("ArrowRight")
    assert.equal(await handle.getAttribute("aria-valuenow"), "55")
  },
  async carousel(el) {
    await el.locator("[data-next]").click()
    await page.waitForFunction(
      () => document.querySelector("[data-track]").scrollLeft > 0
    )
  },
  async combobox(el) {
    const field = el.locator("input")
    await field.click()
    const menu = el.getByRole("listbox")
    const trigger = await el.boundingBox()
    const popup = await menu.boundingBox()
    assert.ok(
      popup.y >= trigger.y + trigger.height ||
        popup.y + popup.height <= trigger.y,
      "The menu must leave the field visible"
    )
    await field.press("Escape")
    assert.equal(await field.getAttribute("aria-expanded"), "false")
    await field.fill("nux")
    await field.press("Enter")
    assert.equal(await field.inputValue(), "Nuxt")
  },
  async "multi-select"(el) {
    const field = el.getByRole("combobox")
    const chips = el.locator("[data-chip]")
    const option = (name) => el.getByRole("option", { name, exact: true })
    await field.fill("missing")
    await el.getByText("No results found.").waitFor()
    await field.fill("sVe")
    assert.equal(await el.getByRole("option").count(), 1)
    await field.press("Enter")
    await el.getByRole("button", { name: "Remove Svelte" }).waitFor()
    assert.equal(await field.inputValue(), "")
    assert.equal(await option("Svelte").getAttribute("aria-selected"), "true")
    assert.equal(await chips.count(), 3)
    await option("Vue").click()
    assert.equal(await chips.count(), 2)
    await field.press("Backspace")
    assert.equal(await chips.count(), 1)
    await field.press("Escape")
    assert.equal(await field.getAttribute("aria-expanded"), "false")
    await field.press("ArrowDown")
    await field.press("ArrowDown")
    await field.press("Enter")
    await el.getByRole("button", { name: "Remove Vue" }).click()
    await el.getByRole("button", { name: "Clear all" }).click()
    assert.equal(await chips.count(), 0)
    await field.press("Tab")
    assert.equal(await field.getAttribute("aria-expanded"), "false")
  },
  async command(el) {
    await el.locator("input").fill("prof")
    await el.locator("input").press("Enter")
    assert.equal(
      await el.locator("[aria-selected=true]").getAttribute("data-value"),
      "Profile"
    )
  },
  async toast(el) {
    await el.locator("[data-trigger]").click()
    await el.locator("[data-dismiss]").click()
    assert.equal(await el.locator(":popover-open").count(), 0)
  },
  async accordion(el) {
    assert.equal(await el.locator("details[open]").count(), 1)
    const heads = el.locator("summary")
    await heads.first().click()
    await heads.nth(1).press("Enter")
    assert.equal(await el.locator("details[open]").count(), 1)
  },
  async collapsible(el) {
    await el.locator("summary").click()
    assert.ok(await el.evaluate((e) => e.open))
  },
  async "color-picker"(el) {
    await checkColorPicker(el)
    const example = examplesFor(el)
    await example("controlled")
    await el.getByRole("button", { name: "Brand color" }).click()
    const field = el.locator("[data-hex]")
    await field.fill("#6c9")
    await field.press("Enter")
    assert.equal(await page.locator("output").innerText(), "#66cc99")
    await el.getByRole("slider", { name: "Opacity" }).fill("50")
    assert.equal(await page.locator("output").innerText(), "#66cc9980")
    for (const variant of ["swatch-only", "circular"]) {
      await example(variant)
      const trigger = el.locator("[data-color-trigger]")
      await trigger.waitFor()
      assert.equal(await trigger.innerText(), "")
      await trigger.click()
      await field.waitFor()
      await page.mouse.click(1, 1)
      await field.waitFor({ state: "hidden" })
    }
    await example("inline")
    await field.waitFor()
    assert.equal(await el.locator("[data-color-trigger]").count(), 0)
    await example("native")
    await el.locator("input[type=color]").fill("#a41d85")
    assert.equal(await el.locator("input[type=text]").inputValue(), "#A41D85")
    await example("disabled")
    assert.ok(await el.locator("[data-color-trigger]").isDisabled())
  },
  async "segmented-control"(el) {
    const radios = el.getByRole("radio")
    assert.equal(await radios.count(), 3)
    assert.ok(await radios.nth(1).isChecked())
    await radios.nth(1).press("ArrowRight")
    assert.ok(await radios.last().isChecked())
    assert.equal(await el.locator(":checked").count(), 1)
    await radios.first().click()
    assert.ok(await radios.first().isChecked())
    const example = examplesFor(el)
    await example("sizes")
    const heights = await page
      .locator(".ui-segmented-control")
      .evaluateAll((groups) => groups.map((group) => group.offsetHeight))
    assert.ok(heights[0] < heights[1] && heights[1] < heights[2])
    await example("full-width")
    assert.ok(
      await el.evaluate(
        (group) => group.offsetWidth === group.parentElement.clientWidth
      )
    )
    await example("icons")
    assert.equal(await el.locator("svg").count(), 3)
    await el.getByRole("radio", { name: "List" }).click()
    assert.ok(await radios.nth(1).isChecked())
    await example("controlled")
    await el.getByRole("radio", { name: "Annual" }).click()
    assert.equal(await page.locator("output").innerText(), "$120 per year")
    await example("multiple")
    const boxes = el.getByRole("checkbox")
    await boxes.nth(1).press("Space")
    assert.equal(await el.locator(":checked").count(), 2)
    await boxes.first().click()
    assert.ok(await boxes.nth(1).isChecked())
    assert.equal(await el.locator(":checked").count(), 1)
    await example("disabled")
    assert.ok(await radios.nth(1).isDisabled())
    await radios.first().press("ArrowRight")
    assert.ok(await radios.last().isChecked())
    await example("form")
    assert.equal(
      await el.evaluate((group) => group.form.checkValidity()),
      false
    )
    await radios.last().click()
    await page.getByRole("button", { name: "Save" }).click()
    assert.equal(
      await page.locator("output").innerText(),
      "Saved Express delivery"
    )
    await page.getByRole("button", { name: "Reset" }).click()
    assert.equal(await el.locator(":checked").count(), 0)
    assert.equal(await page.locator("output").innerText(), "")
    await example("navigation")
    await el.getByRole("link", { name: "Vue" }).click()
    await el.locator('a[href="#vue"][aria-current="page"]').waitFor()
    assert.equal(await el.locator("[aria-current]").count(), 1)
    await example("rtl")
    assert.equal(
      await el.evaluate((group) => getComputedStyle(group).direction),
      "rtl"
    )
    await radios.nth(1).press("ArrowLeft")
    assert.ok(await radios.last().isChecked())
  },
  async "radio-group"(el) {
    const radios = el.getByRole("radio")
    await radios.nth(1).press("ArrowDown")
    assert.ok(await radios.nth(2).isChecked())
  },
  async select(el) {
    const menu = page.getByRole("listbox")
    await el.click()
    await menu.waitFor()
    assert.equal(await menu.evaluate((e) => e.offsetHeight), 200)
    await page.keyboard.press("b")
    await page.keyboard.press("Enter")
    assert.equal(await el.innerText(), "Banana")
    await el.press("ArrowDown")
    await page.keyboard.press("Escape")
    assert.equal(await el.innerText(), "Banana")
    await el.click()
    await page.getByRole("option", { name: "Apple", exact: true }).click()
    assert.equal(await page.locator("select[name=fruit]").inputValue(), "apple")
  },
  async toggle(el) {
    assert.equal(await el.getAttribute("aria-pressed"), "false")
    await el.click()
    assert.equal(await el.getAttribute("aria-pressed"), "true")
    await el.press("Space")
    assert.equal(await el.getAttribute("aria-pressed"), "false")
  },
  async button(el) {
    assert.equal(await el.getAttribute("type"), "button")
    assert.equal(await page.locator(".ui-button").count(), 2)
  },
  async checkbox(el) {
    if ((await el.getAttribute("role")) !== "switch") {
      assert.ok(await page.locator("[name=terms]").isChecked())
      assert.ok(await page.locator("[name=disabled]").isDisabled())
    }
    await el.click()
    assert.ok(await el.isChecked())
    const value = await el.evaluate((field) => {
      const form = document.createElement("form")
      field.before(form)
      form.append(field)
      return new FormData(form).get(field.name)
    })
    assert.equal(value, "on")
    await el.press("Space")
    assert.ok(!(await el.isChecked()))
  },
  async switch(el) {
    await checks.checkbox(el)
  },
  async input(el) {
    await el.fill("Testing")
    assert.equal(await el.inputValue(), "Testing")
  },
  async textarea(el) {
    await checks.input(el)
  },
  async label(el) {
    await el.click()
    assert.ok(await el.locator("input").isChecked())
  },
  async "native-select"(el) {
    assert.equal(await el.inputValue(), "")
    await el.selectOption("in-progress")
    assert.equal(await el.inputValue(), "in-progress")
  },
  async progress(el) {
    await page.waitForFunction(
      () => document.querySelector("progress")?.position === 0.66
    )
  },
  async badge() {
    assert.equal(await page.locator(".ui-badge").count(), 4)
  },
  async kbd() {
    assert.equal(await page.locator("kbd.ui-kbd").count(), 6)
  },
  async separator(el) {
    assert.equal(await el.getAttribute("aria-orientation"), "horizontal")
  },
  async skeleton(el) {
    assert.equal(await el.getAttribute("aria-hidden"), "true")
  },
  async spinner(el) {
    assert.equal(await el.getAttribute("role"), "status")
  },
}

// Measured desktop demo bounds, in CSS pixels. Allow for fractional font metrics
// and the extra week in a six-row calendar month.
const referenceBounds = {
  "number-field": [194, 56],
  "tags-input": [300, 58],
  stepper: [472, 86],
  sonner: [98, 32],
  accordion: [384, 178],
  "aspect-ratio": [384, 216],
  calendar: [214, 264],
  card: [384, 357],
  "code-block": [512, 356],
  combobox: [237, 32],
  command: [384, 312],
  "context-menu": [320, 180],
  "input-group": [320, 32],
  "input-otp": [192, 32],
  menubar: [288, 32],
  "message-scroller": [384, 349],
  questionnaire: [448, 382],
  "radio-group": [110, 64],
  resizable: [384, 240],
  "scroll-area": [192, 288],
  select: [192, 32],
  table: [558, 372],
  tabs: [400, 174],
  textarea: [320, 64],
  "toggle-group": [130, 32],
}
for (const name of ["dialog", "drawer", "alert-dialog", "sheet"]) {
  checks[name] = async (el) => {
    await el.click()
    const dialog = page.locator("dialog[open]")
    await dialog.waitFor()
    await page.keyboard.press("Escape")
    await dialog.waitFor({ state: "hidden" })
    await el.click()
    await dialog.locator("button[value=confirm]").click()
    await dialog.waitFor({ state: "hidden" })
  }
}
for (const name of [
  "tooltip",
  "hover-card",
  "popover",
  "context-menu",
  "dropdown-menu",
]) {
  checks[name] = async (el) => {
    const popup = page.locator("[popover]:popover-open").first()
    if (name === "context-menu") {
      await el.click()
      assert.equal(
        await popup.isVisible(),
        false,
        "Left click opened the context menu"
      )
      assert.equal(await el.getAttribute("aria-expanded"), "false")
      await el.press("Enter")
      await popup.waitFor()
      await page.keyboard.press("Escape")
      await popup.waitFor({ state: "hidden" })
      await el.click({ button: "right" })
    } else if (["tooltip", "hover-card"].includes(name)) await el.focus()
    else await el.click()
    await popup.waitFor()
    if (name.endsWith("menu")) {
      // A menu can overlap its trigger in the short test viewport. Keep
      // pointer hover from competing with keyboard submenu navigation.
      await page.mouse.move(1, 1)
      const parent = popup.locator("[aria-haspopup=menu]")
      await parent.press("ArrowRight")
      const child = popup.locator("[role=menu]:popover-open")
      await child.waitFor()
      assert.equal(await child.locator("[role=menuitem]:focus").count(), 1)
      await page.keyboard.press("ArrowLeft")
      assert.equal(await parent.getAttribute("aria-expanded"), "false")
      await page.keyboard.press("Home")
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
    } else await page.keyboard.press("Escape")
    await popup.waitFor({ state: "hidden" })
  }
}
try {
  for (const name of converted) {
    const geometry = []
    for (const framework of ["react", "vue"]) {
      const response = await page.goto(
        base + "/" + framework + "-" + name + ".html"
      )
      assert.ok(response.ok())
      const el = page.locator(".ui-" + name).first()
      if (
        name.startsWith("dropdown-menu-") &&
        name !== "dropdown-menu-trigger"
      ) {
        await page.locator(".ui-dropdown-menu-trigger").first().click()
        if (name === "dropdown-menu-sub-content")
          await page
            .locator(".ui-dropdown-menu-sub-trigger")
            .press("ArrowRight")
      }
      await el.waitFor({ state: "visible" })
      await waitForFonts()
      // Measure layout before transforms so a rotating SVG has a stable size.
      const box = await el.evaluate((node) => ({
        width: node.clientWidth,
        height: node.clientHeight,
      }))
      assert.ok(await el.isVisible(), framework + " " + name)
      const bounds = referenceBounds[name]
      if (bounds) {
        const { width, height } = await el.boundingBox()
        const weeks =
          name === "calendar"
            ? (await el.locator("[data-days] button").count()) / 7
            : 5
        const expectedHeight = bounds[1] + (weeks - 5) * 36
        assert.ok(
          Math.abs(width - bounds[0]) <= 2 &&
            Math.abs(height - expectedHeight) <= 6,
          framework +
            " " +
            name +
            " measured " +
            width +
            " × " +
            height +
            ", expected " +
            bounds[0] +
            " × " +
            expectedHeight
        )
      }
      geometry.push(box)
      const width = await page.evaluate(
        () => document.documentElement.scrollWidth
      )
      assert.ok(width <= 640, framework + " " + name + " overflow")
      if (checks[name]) await checks[name](el)
      assert.deepEqual(errors, [], framework + " " + name + " browser errors")
    }
    for (const key of ["width", "height"])
      assert.ok(
        Math.abs(geometry[0][key] - geometry[1][key]) < 1.5,
        name + " " + key + " mismatch " + JSON.stringify(geometry)
      )
    console.log("PASS", name)
  }
  console.log(converted.length + " pairs rendered in isolation.")
  for (const [viewport, expandedWidth] of [
    [640, 288],
    [1024, 256],
  ]) {
    await page.setViewportSize({ width: viewport, height: 288 })
    for (const framework of ["react", "vue"]) {
      for (const [suffix, mode, width] of [
        ["collapse-to-icons", "icon", 48],
        ["offcanvas", "offcanvas", 0],
        ["fixed-sidebar", "none", expandedWidth],
      ]) {
        await page.goto(
          base + "/" + framework + "-sidebar--" + suffix + ".html"
        )
        const aside = page.locator(".ui-sidebar")
        await aside.waitFor()
        assert.equal(await aside.getAttribute("data-collapsible"), mode)
        const trigger = page.locator("[data-sidebar-trigger]")
        if (mode === "none") {
          await aside.locator("a").first().press("Control+b")
          assert.equal(
            await aside.evaluate((el) => el.offsetWidth),
            expandedWidth
          )
          assert.equal(await trigger.count(), 0)
          continue
        }
        await trigger.click()
        await page.waitForFunction(
          (w) => document.querySelector(".ui-sidebar").offsetWidth === w,
          width
        )
        assert.equal(await trigger.getAttribute("aria-expanded"), "false")
        assert.equal(await aside.isVisible(), mode === "icon")
        await trigger.press("Control+b")
        await page.waitForFunction(
          (w) => document.querySelector(".ui-sidebar").offsetWidth === w,
          expandedWidth
        )
        assert.equal(await trigger.getAttribute("aria-expanded"), "true")
      }
      console.log(
        "PASS",
        framework,
        viewport,
        "sidebar collapse modes and keyboard toggle"
      )
    }
  }
  const examples = []
  for (const framework of ["react", "vue"]) {
    const field = page.getByRole("combobox")
    await page.setViewportSize({ width: 320, height: 360 })
    await page.goto(base + "/" + framework + "-combobox--auto-highlight.html")
    await page
      .locator('[role="option"][data-active="true"]', { hasText: "Nuxt" })
      .waitFor()
    await field.press("Enter")
    assert.equal(await field.inputValue(), "Nuxt")
    await page.goto(base + "/" + framework + "-combobox--custom.html")
    await field.evaluate((input) => {
      input.parentElement.addEventListener("item-select", (event) => {
        input.dataset.selected = event.detail
      })
    })
    await field.fill("missing")
    await page.getByText("No teammates found.").waitFor()
    await field.fill("frontend")
    assert.equal(await page.getByRole("option").count(), 1)
    await page.getByText("Engineering", { exact: true }).click()
    assert.equal(await field.inputValue(), "Jamie Lee")
    assert.equal(await field.getAttribute("data-selected"), "jamie")
    await field.click()
    assert.equal(await page.locator('[aria-selected="true"]').count(), 1)
    await field.fill("growth")
    await field.press("Enter")
    assert.equal(await field.inputValue(), "Sam Rivera")
    await page.goto(base + "/" + framework + "-combobox--groups.html")
    await field.fill("Billing")
    assert.equal(await page.getByRole("group").count(), 1)
    await page.goto(
      base + "/" + framework + "-multi-select--custom-options.html"
    )
    await field.fill("frontend")
    await field.press("Enter")
    await page.locator(".person-chip", { hasText: "Jamie Lee" }).waitFor()
    assert.equal(await page.locator(".person-chip").count(), 2)
    await field.fill("missing")
    await page.getByText("No teammates found.").waitFor()
    await field.press("Escape")
    assert.equal(await field.inputValue(), "")
    assert.deepEqual(errors, [])
    console.log(
      "PASS",
      framework,
      "custom option labels, values, chips and empty results"
    )
  }
  for (const framework of ["react", "vue"]) {
    await page.setViewportSize({ width: 320, height: 395 })
    const example = (suffix) =>
      page.goto(base + "/" + framework + "-multi-select--" + suffix + ".html")
    const field = page.getByRole("combobox")
    await example("grouped")
    await field.fill("Engineering")
    assert.equal(await page.getByRole("option").count(), 3)
    await field.press("ArrowUp")
    await field.press("Enter")
    await page.getByRole("button", { name: "Remove Backend" }).waitFor()
    await example("compact")
    await field.click()
    await page.getByRole("option", { name: "Bug" }).click()
    await page.locator("[data-chip]", { hasText: "4 selected" }).waitFor()
    assert.equal(await page.locator("[data-chip]").innerText(), "4 selected")
    await example("disabled")
    assert.ok(await field.isDisabled())
    await example("rtl")
    await field.click()
    const box = await page.locator(".ui-multi-select").boundingBox()
    assert.ok(box.x >= 0 && box.x + box.width <= 320)
    assert.deepEqual(errors, [])
    console.log("PASS", framework, "multi-select variants at 320px")
  }
  for (const framework of ["react", "vue"]) {
    const group = async (suffix = "") => {
      const file = framework + "-button-group" + (suffix ? "--" + suffix : "")
      await page.goto(base + "/" + file + ".html")
      await page.locator(".ui-button-group").first().waitFor()
    }
    await page.setViewportSize({ width: 322, height: 540 })
    for (const suffix of ["split", "separator"]) {
      await group(suffix)
      const buttons = page.getByRole("button")
      assert.equal(await buttons.count(), 2)
      const divider = await page.getByRole("separator").boundingBox()
      const left = await buttons.first().boundingBox()
      const right = await buttons.last().boundingBox()
      assert.equal(divider.width, 1)
      assert.equal(divider.height, left.height)
      assert.equal(right.height, left.height)
      assert.equal(left.x + left.width, divider.x)
      assert.equal(divider.x + divider.width, right.x)
      if (suffix === "split") {
        assert.equal(right.width, right.height)
        assert.equal(await buttons.last().locator("svg").count(), 1)
      }
    }
    for (const [suffix, selector] of [
      ["", ".ui-dropdown-menu"],
      ["rtl", ".ui-dropdown-menu"],
      ["dropdown", ".ui-dropdown-menu"],
      ["popover", ".ui-popover"],
      ["select", ".ui-select"],
    ]) {
      await group(suffix)
      const trigger = page.locator(selector)
      const panel = page.locator(":popover-open")
      await trigger.click()
      await panel.waitFor()
      await trigger.click()
      await panel.waitFor({ state: "detached" })
      await trigger.press("Enter")
      await panel.waitFor()
      await page.keyboard.press("Escape")
      await panel.waitFor({ state: "detached" })
      assert.equal(await trigger.getAttribute("aria-expanded"), "false")
      if (suffix === "select") {
        await trigger.click()
        await page.getByRole("option", { name: "€ EUR" }).click()
        assert.match(await trigger.textContent(), /EUR/)
      } else {
        const radius = await trigger.evaluate((el) => {
          const style = getComputedStyle(el)
          return [style.borderStartStartRadius, style.borderStartEndRadius]
        })
        assert.deepEqual(radius, ["0px", "10px"])
      }
    }
    for (const suffix of ["nested", "input-group"]) {
      await group(suffix)
      const voice = page.getByRole("button", { name: "Voice Mode" })
      const message = page.getByRole("textbox")
      await voice.click()
      assert.ok(await message.isDisabled())
      await voice.click()
      assert.ok(await message.isEnabled())
    }
    assert.deepEqual(errors, [])
    console.log(
      "PASS",
      framework,
      "group dividers, popup triggers, currency and voice mode"
    )
  }
  for (const framework of ["react", "vue"]) {
    const example = async (suffix) =>
      page.goto(base + "/" + framework + "-attachment--" + suffix + ".html")
    await example("image")
    await page.getByRole("button", { name: "Open workspace.png" }).click()
    await page.getByRole("dialog").waitFor()
    await page.keyboard.press("Escape")
    await page.getByRole("button", { name: "Remove workspace.png" }).click()
    assert.equal(await page.locator(".ui-attachment").count(), 2)
    await example("states")
    await page.getByRole("button", { name: "Retry upload" }).click()
    await page.getByText("Uploaded", { exact: true }).waitFor()
    await example("trigger")
    await page
      .getByRole("button", { name: "Preview research-summary.pdf" })
      .click()
    await page.getByRole("dialog").waitFor()
    await page.getByRole("button", { name: "Close" }).click()
    await page
      .getByRole("button", { name: "Remove research-summary.pdf" })
      .click()
    await page.getByText("No attachments").waitFor()
    assert.deepEqual(errors, [])
    console.log("PASS", framework, "attachment previews, removal and retry")
  }
  for (const framework of ["react", "vue"]) {
    for (const suffix of [
      "checkboxes",
      "checkboxes-icons",
      "radio-group",
      "radio-icons",
    ]) {
      await page.goto(
        base + "/" + framework + "-dropdown-menu--" + suffix + ".html"
      )
      const trigger = page.locator(".ui-dropdown-menu-trigger")
      await trigger.press("ArrowDown")
      const role = suffix.startsWith("radio")
        ? "menuitemradio"
        : "menuitemcheckbox"
      const items = page.getByRole(role)
      assert.equal(await items.count(), 3)
      assert.equal(
        await items.first().evaluate((el) => el === document.activeElement),
        true
      )
      await page.keyboard.press("End")
      await page.keyboard.press("Space")
      await page.waitForFunction(
        () => document.activeElement?.getAttribute("aria-checked") === "true"
      )
      assert.equal(await items.last().getAttribute("aria-checked"), "true")
      if (role === "menuitemradio")
        assert.equal(await items.nth(1).getAttribute("aria-checked"), "false")
      await page.keyboard.press("Escape")
      await page.getByRole("menu").waitFor({ state: "hidden" })
      assert.ok(await trigger.evaluate((el) => el === document.activeElement))
    }
  }
  for (const name of converted) {
    for (const framework of ["react", "vue"]) {
      const key = framework + "-" + name
      const list = JSON.parse(await readFile(new URL(key + ".json", folder)))
      for (const { suffix, height } of list)
        examples.push({
          name:
            name === "combobox" && suffix === "multiple"
              ? "multi-select"
              : name,
          height,
          src: base + "/" + key + "--" + suffix + ".html",
        })
    }
  }
  await page.setViewportSize({ width: 1280, height: 840 })
  const issues = []
  const tall = []
  for (let i = 0; i < examples.length; i += 10) {
    const batch = examples.slice(i, i + 10)
    await page.setContent(
      batch
        .map(
          ({ src, height }) =>
            '<iframe width="580" height="' +
            height +
            '" src="' +
            src +
            '"></iframe>'
        )
        .join("")
    )
    const result = await page.evaluate(async (batch) => {
      return Promise.all(
        Array.from(
          document.querySelectorAll("iframe"),
          async (frame, index) => {
            const doc = frame.contentDocument
            const { src, name, height } = batch[index]
            for (
              let retries = 0;
              !doc.querySelector("#app > *") && retries < 40;
              retries++
            )
              await new Promise((resolve) => setTimeout(resolve, 25))
            await doc.fonts.load("14px Geist")
            await doc.fonts.ready
            const el = doc.documentElement
            const desktopWidth = el.scrollWidth
            frame.width = "322"
            return {
              file: src.split("/").pop(),
              missing: !doc.querySelector(".ui-" + name),
              width: desktopWidth,
              mobileWidth: el.scrollWidth,
              height: el.scrollHeight - height,
            }
          }
        )
      )
    }, batch)
    for (const r of result) {
      if (r.missing || r.width > 580 || r.mobileWidth > 322) issues.push(r)
      if (r.height > 10) tall.push(r)
    }
  }
  console.log("Additional previews checked", examples.length)
  console.log(
    "Vertical scrolling",
    tall
      .filter((r) => r.file.startsWith("react"))
      .map((r) => [r.file, r.height])
  )
  assert.deepEqual(issues, [])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.close()
}
