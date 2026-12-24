import {
  adapterIds,
  nativeIds,
  frameworks,
  isAdapter,
} from "../components/frameworks.ts"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { chromium } from "playwright-core"

const base = process.env.PREVIEW_URL || "http://127.0.0.1:4000"
const app = new URL("../", import.meta.url)
const { converted } = JSON.parse(
  await readFile(new URL("public/standalone/index.json", app))
)
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
const page = await browser.newPage({ viewport: { width: 1366, height: 840 } })
const errors = []
page.on("pageerror", (error) => errors.push(error.message))
await page.addInitScript(() => {
  // Capture what the app would write without changing the user's clipboard.
  Object.defineProperty(navigator, "clipboard", {
    value: {
      writeText: async (text) => {
        window.lastCopy = text
      },
    },
  })
})
async function verifyCopy(section, framework, name) {
  const ext = frameworks[framework].extension
  const file = name + "." + ext
  const expected = await readFile(
    new URL("public/standalone/" + framework + "-" + name + ".txt", app),
    "utf8"
  )
  const button = section.getByRole("button", { name: "Copy component" })
  await button.click({ timeout: 8000 })
  await section.getByText("Copied", { exact: true }).waitFor({ timeout: 4000 })
  assert.equal(await page.evaluate(() => window.lastCopy), expected, file)
}
try {
  for (const framework of [...adapterIds, ...nativeIds]) {
    const dark = framework === "vue" || framework === "angular"
    await page.emulateMedia({ colorScheme: dark ? "dark" : "light" })
    await page.setViewportSize({ width: 1366, height: 840 })
    const response = await page.goto(base + "/standalone/" + framework, {
      waitUntil: "load",
      timeout: 90000,
    })
    assert.equal(response.status(), 200)
    const sections = page.locator('[data-slot="standalone-preview"]')
    await sections.first().waitFor()
    assert.equal(await sections.count(), converted.length)
    for (const id of converted) {
      const section = page.locator(
        '[data-slot="standalone-preview"][data-component="' + id + '"]'
      )
      await section.evaluate((node) =>
        node.scrollIntoView({ block: "center", behavior: "instant" })
      )
      const frame = section.frameLocator("iframe")
      if (id.startsWith("dropdown-menu-") && id !== "dropdown-menu-trigger") {
        await frame.locator(".ui-dropdown-menu-trigger").first().click()
        if (id === "dropdown-menu-sub-content")
          await frame
            .locator(".ui-dropdown-menu-sub-trigger")
            .press("ArrowRight")
      }
      await frame
        .locator(".ui-" + id)
        .first()
        .waitFor({ state: "visible" })
      assert.equal(
        await section
          .frameLocator("iframe")
          .locator("html")
          .evaluate((el) => el.classList.contains("dark")),
        dark,
        id + " theme"
      )
      await verifyCopy(section, framework, id)
    }
    await page.setViewportSize({ width: 360, height: 800 })
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      )
    )
    for (const frame of page
      .frames()
      .filter((f) => f.url().includes("/standalone/" + framework + "-"))) {
      assert.ok(
        await frame.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth
        ),
        frame.url() + " overflows"
      )
    }
    console.log(
      "PASS",
      framework,
      converted.length,
      "gallery previews, copies and mobile layout"
    )
    const filter = page.getByRole("searchbox", { name: "Filter components" })
    await filter.fill("DropdownMenuItem")
    await sections
      .filter({
        has: page.locator('iframe[title*="dropdown-menu-item preview"]'),
      })
      .waitFor()
    assert.equal(await sections.count(), 1)
    await filter.fill("select")
    assert.deepEqual(
      (
        await sections.evaluateAll((nodes) =>
          nodes.map((node) => node.dataset.component)
        )
      ).sort(),
      ["multi-select", "native-select", "select"]
    )
    await page.getByRole("button", { name: "Violet", exact: true }).click()
    const pick = sections.filter({
      has: page.getByRole("link", { name: "Select", exact: true }),
    })
    await pick.scrollIntoViewIfNeeded()
    const dropdown = pick.frameLocator("iframe")
    await dropdown.getByRole("combobox").click()
    const list = dropdown.getByRole("listbox")
    await list.waitFor()
    assert.equal(
      await list.evaluate((el) =>
        getComputedStyle(el).getPropertyValue("--primary").includes("#7c3aed")
      ),
      true
    )
    await dropdown.getByRole("option", { name: "Grapes", exact: true }).click()
    assert.equal(await dropdown.getByRole("combobox").innerText(), "Grapes")
    await pick.getByRole("button", { name: "Copy component" }).click()
    await pick.getByText("Copied", { exact: true }).waitFor()
    assert.match(
      await page.evaluate(() => window.lastCopy),
      /--primary: light-dark\(#7c3aed/
    )
    console.log(
      "PASS",
      framework,
      "search, theme, styled Select and themed copy"
    )
    await filter.fill("toggle")
    await page.getByRole("link", { name: "Toggle", exact: true }).click()
    await page.waitForURL(base + "/docs/components/" + framework + "/toggle")
    await page
      .getByRole("heading", { name: "Toggle", level: 1, exact: true })
      .waitFor()
    await verifyCopy(
      page.locator('[data-slot="standalone-preview"]'),
      framework,
      "toggle"
    )
    const toggle = page
      .frameLocator('[data-slot="standalone-preview"] iframe')
      .getByRole("button")
    await toggle.click()
    await page
      .frameLocator('[data-slot="standalone-preview"] iframe')
      .getByRole("button", { pressed: true })
      .waitFor()
    assert.deepEqual(errors, [])
    console.log("PASS", framework, "Toggle docs, copy and interaction")
    await page.goto(base + "/standalone/" + framework + "/examples", {
      waitUntil: "domcontentloaded",
    })
    const search = page.getByRole("searchbox", { name: "Search examples" })
    await search.fill("select groups")
    await page
      .locator(
        'a[href="/docs/components/' + framework + '/select#example-groups"]'
      )
      .click()
    const panel = page.locator(
      '[data-slot="standalone-example"][aria-label="Groups"]'
    )
    await page.waitForURL("**/select#example-groups", { waitUntil: "load" })
    await page.waitForFunction(() => {
      const top = document
        .getElementById("example-groups")
        ?.getBoundingClientRect().top
      return top !== undefined && top >= 0 && top < innerHeight
    })
    const preview = panel.frameLocator("iframe")
    await preview.getByRole("combobox").click()
    await preview.getByRole("option", { name: "Carrot" }).click()
    assert.equal(await preview.getByRole("combobox").innerText(), "Carrot")
    await panel.getByRole("button", { name: "Code", exact: true }).click()
    const manifest = JSON.parse(
      await readFile(
        new URL("public/standalone/" + framework + "-select.json", app)
      )
    )
    const expected = manifest.find((entry) => entry.suffix === "groups").code
    assert.equal(await panel.locator("pre code").textContent(), expected)
    const options = panel.getByRole("button", { name: "Copy options" })
    await options.press("ArrowDown")
    await panel.getByRole("menuitem", { name: "Copy standalone" }).waitFor()
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Enter")
    await panel.getByText("Copied modular", { exact: true }).waitFor()
    assert.equal(await page.evaluate(() => window.lastCopy), expected)
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      )
    )
    assert.deepEqual(errors, [])
    console.log(
      "PASS",
      framework,
      "examples search, Select groups, code and copy"
    )
    if (!isAdapter(framework)) continue
    await page.goto(base + "/docs/components/" + framework + "/date-picker")
    const pickerFrame = page.locator('iframe[src$="-date-picker.html"]')
    await page.waitForFunction(
      (frame) => frame.style.minHeight !== "",
      await pickerFrame.elementHandle()
    )
    const picker = pickerFrame.contentFrame()
    const dateTrigger = picker.locator("[data-trigger]")
    const calendar = picker.locator("[data-calendar]")
    await dateTrigger.click()
    await calendar.waitFor()
    await calendar.evaluate((el) =>
      Promise.all(el.getAnimations().map((animation) => animation.finished))
    )
    const buttonBox = await dateTrigger.boundingBox()
    const popupBox = await calendar.boundingBox()
    assert.ok(
      popupBox.y >= buttonBox.y + buttonBox.height,
      "Calendar covers trigger"
    )
    const center = (box) => box.x + box.width / 2
    assert.ok(Math.abs(center(popupBox) - center(buttonBox)) <= 1)
    await picker.getByRole("button", { name: "Next month" }).click()
    await picker.getByRole("button", { name: "Previous month" }).click()
    await picker.locator("[aria-current=date]").click()
    await calendar.waitFor({ state: "hidden" })
    console.log("PASS", framework, "Date picker alignment and month navigation")
    await page.goto(base + "/docs/components/" + framework + "/data-table")
    const usage = page.locator("#usage ~ div[data-not-typeset]").filter({
      has: page.locator('a[download][href$="-data-table-demo.zip"]'),
    })
    for (const [label, suffix] of [
      ["Copy standalone", "-standalone"],
      ["Copy modular", ""],
    ]) {
      const expected = await readFile(
        new URL(
          "public/standalone/" +
            framework +
            "-data-table-demo" +
            suffix +
            ".txt",
          app
        ),
        "utf8"
      )
      if (!suffix)
        await usage.getByRole("button", { name: "Copy options" }).click()
      await usage
        .getByRole(suffix ? "button" : "menuitem", { name: label })
        .click()
      await page.waitForFunction((value) => window.lastCopy === value, expected)
    }
    const zip = await usage.locator("a[download]").getAttribute("href")
    assert.equal(zip, "/standalone/" + framework + "-data-table-demo.zip")
    assert.ok((await fetch(base + zip)).ok)
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      )
    )
    console.log("PASS", framework, "Data Table standalone, modular and ZIP")
    await page.setViewportSize({ width: 1366, height: 840 })
    const trigger = page.getByRole("button", { name: "Search documentation" })
    await trigger.click()
    const dialog = page.getByRole("dialog", { name: "Search SpanUI" })
    const field = dialog.getByRole("combobox")
    const active = dialog.locator('[data-active="true"]')
    await field.waitFor()
    assert.equal(await active.innerText(), "Home")
    assert.deepEqual(
      await dialog.evaluate((el) => [
        el.offsetWidth,
        el.offsetHeight,
        el.offsetTop,
      ]),
      [512, 408, 126]
    )
    for (const id of converted.filter((id) => id.includes("-"))) {
      const symbol = id
        .split("-")
        .map((s) => (s === "otp" ? "OTP" : s[0].toUpperCase() + s.slice(1)))
        .join("")
      await field.fill(symbol)
      await dialog
        .locator('[role="option"][data-value="' + id + '"]')
        .first()
        .waitFor({ state: "visible", timeout: 2000 })
    }
    if (isAdapter(framework)) {
      await field.fill("SidebarMenuButton")
      assert.equal(await active.innerText(), "Layouts · Sidebar Menu Button")
    }
    await field.fill("butt")
    assert.equal(await active.innerText(), "Button")
    assert.equal(await active.evaluate((row) => row.offsetTop), 32)
    await field.press("ArrowDown")
    assert.equal(await active.innerText(), "Button Group")
    await field.press("Control+c")
    await dialog.getByText("Copied", { exact: true }).waitFor()
    // Search should copy the portable file with its CSS, just like the gallery.
    const copied = await page.evaluate(() => window.lastCopy)
    assert.equal(
      copied,
      await readFile(
        new URL("public/standalone/" + framework + "-button-group.txt", app),
        "utf8"
      )
    )
    assert.match(copied, /\.ui-button-group\s*\{/)
    assert.doesNotMatch(copied, /\.\.\/styles\//)
    await field.fill("no-result-556673")
    await dialog.getByText("No results found.").waitFor()
    assert.equal(await active.count(), 0)
    assert.equal(await dialog.evaluate((el) => el.offsetHeight), 408)
    await field.press("Escape")
    await dialog.waitFor({ state: "hidden" })
    await page.keyboard.press("Control+k")
    await field.waitFor()
    assert.equal(await field.inputValue(), "")
    await page.setViewportSize({ width: 360, height: 800 })
    assert.equal(await dialog.evaluate((el) => el.offsetWidth), 328)
    await field.fill("button-group")
    await field.press("Enter")
    await page.waitForURL("**/docs/components/" + framework + "/button-group")
    await dialog.waitFor({ state: "hidden" })
    assert.deepEqual(errors, [])
    console.log(
      "PASS",
      framework,
      "header search, layout, keyboard, copy and navigation"
    )
    await page.goto(base + "/docs/components/" + framework + "/sonner", {
      waitUntil: "load",
    })
    const demo = page.frameLocator('[data-slot="standalone-preview"] iframe')
    const show = demo.getByRole("button", { name: "Show Toast" })
    const cards = page.locator(".ui-sonner [data-notice]:not([data-leaving])")
    await page.setViewportSize({ width: 1366, height: 840 })
    for (let i = 0; i < 3; i++) await show.click({ timeout: 4000 })
    await cards.nth(2).waitFor({ timeout: 4000 })
    assert.equal(await demo.locator("[data-notice]").count(), 0)
    await page.waitForFunction(
      () =>
        document
          .querySelector(".ui-sonner [data-notice]:last-child")
          ?.getBoundingClientRect().top === 24
    )
    assert.equal((await cards.last().boundingBox()).width, 356)
    await cards.last().hover()
    await page.waitForFunction(
      () =>
        document
          .querySelector(".ui-sonner [data-notice]")
          ?.getBoundingClientRect().top >= 195
    )
    await cards.last().getByRole("button", { name: "Undo" }).click()
    assert.equal(await cards.count(), 2)
    await page.mouse.move(10, 300)
    const types = page.frameLocator('iframe[title="Types example"]')
    const icons = new Set()
    for (const name of [
      "Default",
      "Success",
      "Info",
      "Warning",
      "Error",
      "Promise",
    ]) {
      await types.getByText(name, { exact: true }).click()
      const current = cards.last()
      const icon = current.locator("[data-content] > svg")
      if (name === "Default") {
        assert.equal(await icon.count(), 0)
        continue
      }
      const expected = name === "Promise" ? "loading" : name.toLowerCase()
      assert.equal(await current.getAttribute("data-type"), expected)
      assert.deepEqual(
        await icon.evaluate((node) => [
          node.clientWidth,
          node.clientHeight,
          getComputedStyle(node).fill,
        ]),
        [16, 16, "none"]
      )
      const shape = await icon.evaluate((svg) =>
        Array.from(svg.children, (node) => node.outerHTML).join("")
      )
      assert.ok(shape, name + " icon is empty")
      icons.add(shape)
    }
    assert.equal(icons.size, 5)
    await cards
      .last()
      .locator("[data-content]")
      .getByText("Event saved")
      .waitFor({ timeout: 5000 })
    assert.equal(await cards.last().getAttribute("data-type"), "success")
    console.log(
      "PASS",
      framework,
      "Sonner viewport stack, hover, Undo, type icons and Promise"
    )
    await page.setViewportSize({ width: 360, height: 800 })
  }
} finally {
  await browser.close()
}
